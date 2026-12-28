export interface ApiErrorOptions {
  retryAfter?: number | null;
  isTimeout?: boolean;
}

export class ApiError extends Error {
  status: number;
  retryAfter: number | null;
  isTimeout: boolean;

  constructor(message: string, status: number, options?: ApiErrorOptions) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.retryAfter = options?.retryAfter ?? null;
    this.isTimeout = options?.isTimeout ?? false;
  }
}

export interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 15_000;

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}

function parseRetryAfter(headerValue: string | null): number | null {
  if (!headerValue) return null;
  const trimmed = headerValue.trim();
  if (!trimmed) return null;

  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.ceil(seconds);
  }

  const targetTime = Date.parse(trimmed);
  if (!Number.isNaN(targetTime)) {
    return Math.max(0, Math.ceil((targetTime - Date.now()) / 1000));
  }

  return null;
}

function getDefaultErrorMessage(
  status: number,
  retryAfter: number | null
): string {
  if (status === 401) {
    return "Authentication required. Please sign in again.";
  }
  if (status === 403) {
    return "You do not have permission to perform this action.";
  }
  if (status === 404) {
    return "The requested resource was not found.";
  }
  if (status === 429) {
    return retryAfter !== null
      ? `Too many requests. Please try again in ${retryAfter}s.`
      : "Too many requests. Please try again shortly.";
  }
  if (status >= 500) {
    return "Server error. Please try again shortly.";
  }
  return `Request failed (${status})`;
}

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
}

export function resolveEndpoint(
  override: string | undefined,
  fallbackPath: string
): string {
  const custom = override?.trim();
  if (custom) return custom;

  const base = getApiBaseUrl();
  const normalizedPath = fallbackPath.startsWith("/")
    ? fallbackPath
    : `/${fallbackPath}`;

  return `${base}${normalizedPath}`;
}

export async function apiRequest<T>(
  url: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal: externalSignal,
    ...fetchOptions
  } = options;

  const headers = new Headers(fetchOptions.headers);
  const hasJsonBody =
    fetchOptions.body !== undefined && !(fetchOptions.body instanceof FormData);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (hasJsonBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (typeof window !== "undefined" && !headers.has("Authorization")) {
    try {
      const rawSession = localStorage.getItem("session");
      if (rawSession) {
        const parsed = JSON.parse(rawSession) as { token?: unknown };
        if (typeof parsed.token === "string" && parsed.token.trim()) {
          headers.set("Authorization", `Bearer ${parsed.token}`);
        }
      }
    } catch {
      // تجاهل البيانات غير الصالحة في الجلسة
    }
  }

  if (externalSignal?.aborted) {
    throw new DOMException("The operation was aborted.", "AbortError");
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const timeoutId: ReturnType<typeof setTimeout> | null =
    timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : null;

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
    });

    if (response.status === 204) {
      return undefined as T;
    }

    const rawText = await response.text();
    let data: unknown = null;

    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const errorRecord =
        data && typeof data === "object" && !Array.isArray(data)
          ? (data as Record<string, unknown>)
          : null;

      let firstValidationError: string | null = null;
      const errorsObj = errorRecord?.errors;
      if (
        errorsObj &&
        typeof errorsObj === "object" &&
        !Array.isArray(errorsObj)
      ) {
        for (const value of Object.values(
          errorsObj as Record<string, unknown>
        )) {
          if (
            Array.isArray(value) &&
            typeof value[0] === "string" &&
            value[0].trim()
          ) {
            firstValidationError = value[0].trim();
            break;
          }
        }
      }

      const retryAfter =
        response.status === 429
          ? parseRetryAfter(response.headers.get("Retry-After"))
          : null;

      const message =
        (typeof errorRecord?.message === "string" &&
          errorRecord.message.trim()) ||
        (typeof errorRecord?.error === "string" && errorRecord.error.trim()) ||
        firstValidationError ||
        getDefaultErrorMessage(response.status, retryAfter);

      throw new ApiError(message, response.status, { retryAfter });
    }

    return data as T;
  } catch (error) {
    if (timedOut) {
      throw new ApiError("Request timed out. Please try again.", 408, {
        isTimeout: true,
      });
    }
    if (externalSignal?.aborted || isAbortError(error)) {
      throw error;
    }
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0
    );
  } finally {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}
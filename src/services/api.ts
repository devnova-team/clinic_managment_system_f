export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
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
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  const hasJsonBody =
    options.body !== undefined && !(options.body instanceof FormData);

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

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const rawText = await response.text();
  let data: Record<string, unknown> | null = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message =
      (typeof data?.message === "string" && data.message) ||
      (typeof data?.error === "string" && data.error) ||
      `Request failed (${response.status})`;

    throw new ApiError(message, response.status);
  }

  return data as T;
}
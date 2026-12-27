import {
  apiRequest,
  ApiError,
  getApiBaseUrl,
  resolveEndpoint,
} from "@/services/api";
import type {
  AuthResponse,
  LoginCredentials,
  UserRole,
} from "../types/auth.types";

export type StaffRole = "reception" | "doctor";

export type RegisterStaffPayload =
  | {
      fullName: string;
      username: string;
      password: string;
      role: "reception";
    }
  | {
      fullName: string;
      username: string;
      password: string;
      role: "doctor";
      specialty: string;
      syndicateCardNumber: string;
    };

export type RegisterStaffResponse = {
  message?: string;
};

type RawAuthUser = {
  id?: string | number;
  name?: string;
  role?: string;
  requiresMfa?: boolean;
};

type LoginApiEnvelope = {
  success?: boolean;
  message?: string;
  data?: {
    user?: RawAuthUser;
    token?: string;
    token_type?: string;
  };
  user?: RawAuthUser;
  token?: string;
};

function normalizeUserRole(rawRole: unknown): UserRole | null {
  if (typeof rawRole !== "string") return null;
  const cleaned = rawRole.trim().toLowerCase().replace(/[\s-]+/g, "_");

  if (
    cleaned === "reception" ||
    cleaned === "receptionist" ||
    cleaned === "front_desk" ||
    cleaned === "frontdesk"
  ) {
    return "reception";
  }

  if (cleaned === "doctor" || cleaned === "physician") {
    return "doctor";
  }

  if (cleaned === "owner" || cleaned === "clinic_owner") {
    return "owner";
  }

  return null;
}

export async function login(
  credentials: LoginCredentials
): Promise<AuthResponse> {
  const loginOverride = process.env.NEXT_PUBLIC_LOGIN_ENDPOINT?.trim();
  if (!loginOverride && !getApiBaseUrl()) {
    throw new Error("API URL is not configured.");
  }

  const endpoint = resolveEndpoint(loginOverride, "/auth/login");

  try {
    const response = await apiRequest<LoginApiEnvelope>(endpoint, {
      method: "POST",
      body: JSON.stringify({
        email: credentials.identifier.trim(),
        password: credentials.password,
      }),
    });

    const rawUser = response?.data?.user ?? response?.user;
    const token = response?.data?.token ?? response?.token;

    if (!rawUser || !token) {
      throw new Error("Unexpected login response from server.");
    }

    const userId =
      typeof rawUser.id === "string" || typeof rawUser.id === "number"
        ? String(rawUser.id).trim()
        : "";
    if (!userId) {
      throw new Error("Unexpected login response from server.");
    }

    const normalizedRole = normalizeUserRole(rawUser.role);
    if (!normalizedRole) {
      console.warn("Unrecognized role from login response:", rawUser.role);
      throw new Error(
        `Unsupported user role: ${String(rawUser.role ?? "unknown")}`
      );
    }

    const user: AuthResponse["user"] = {
      id: userId,
      name:
        typeof rawUser.name === "string" && rawUser.name.trim()
          ? rawUser.name.trim()
          : "Staff",
      role: normalizedRole,
      ...(typeof rawUser.requiresMfa === "boolean"
        ? { requiresMfa: rawUser.requiresMfa }
        : {}),
    };

    return { user, token };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401 || error.status === 403) {
        throw new ApiError("Invalid email or password.", error.status);
      }
      if (error.status === 422 || error.status === 429) {
        throw error;
      }
      throw new ApiError("Login failed. Please try again.", error.status);
    }
    throw error instanceof Error
      ? error
      : new Error("Unable to connect to the server.");
  }
}

export async function registerStaff(
  payload: RegisterStaffPayload
): Promise<RegisterStaffResponse> {
  const staffOverride =
    process.env.NEXT_PUBLIC_STAFF_REGISTRATION_ENDPOINT?.trim();
  if (!staffOverride && !getApiBaseUrl()) {
    throw new Error("API URL is not configured.");
  }

  const endpoint = resolveEndpoint(staffOverride, "/owner/staff");

  return apiRequest<RegisterStaffResponse>(endpoint, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logout(): Promise<void> {
  const endpoint = resolveEndpoint(
    process.env.NEXT_PUBLIC_LOGOUT_ENDPOINT,
    "/auth/logout"
  );

  try {
    await apiRequest<void>(endpoint, {
      method: "POST",
    });
  } finally {
    if (typeof window !== "undefined") {
      localStorage.removeItem("session");
      window.dispatchEvent(new Event("session-changed"));
    }
  }
}
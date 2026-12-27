import { apiRequest, resolveEndpoint } from "@/services/api";
import type {
  ProfileRole,
  ProfileUser,
} from "@/features/profile/types/profile.types";

export type ProfileApiResponse = ProfileUser & {
  role?: ProfileRole;
  message?: string;
};

export type UpdateProfilePayload = ProfileUser & {
  password?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function normalizeProfileRole(rawRole: unknown): ProfileRole | undefined {
  if (typeof rawRole !== "string") return undefined;
  const cleaned = rawRole.trim().toLowerCase();

  if (cleaned === "owner") return "owner";
  if (cleaned === "doctor") return "doctor";
  if (cleaned === "reception" || cleaned === "receptionist") {
    return "reception";
  }

  return undefined;
}

function normalizeProfileResponse(raw: unknown): ProfileApiResponse {
  const root = asRecord(raw) ?? {};
  const data = asRecord(root.data) ?? root;

  const name = typeof data.name === "string" ? data.name : "";
  const email = typeof data.email === "string" ? data.email : "";
  const nationalId =
    typeof data.national_id === "string"
      ? data.national_id
      : typeof data.nationalId === "string"
        ? data.nationalId
        : "";
  const role = normalizeProfileRole(data.role);
  const message = typeof root.message === "string" ? root.message : undefined;

  return {
    name,
    email,
    nationalId,
    ...(role ? { role } : {}),
    ...(message ? { message } : {}),
  };
}

function getProfileEndpoint() {
  return resolveEndpoint(
    process.env.NEXT_PUBLIC_PROFILE_ENDPOINT,
    "/profile"
  );
}

export async function getMyProfile(
  signal?: AbortSignal
): Promise<ProfileApiResponse> {
  const response = await apiRequest<unknown>(getProfileEndpoint(), {
    method: "GET",
    signal,
  });

  return normalizeProfileResponse(response);
}

export async function updateMyProfile(
  payload: UpdateProfilePayload
): Promise<ProfileApiResponse> {
  const body: Record<string, string> = {
    name: payload.name.trim(),
    email: payload.email.trim(),
    national_id: payload.nationalId.trim(),
  };

  if (payload.password?.trim()) {
    body.password = payload.password;
  }

  const response = await apiRequest<unknown>(getProfileEndpoint(), {
    method: "PATCH",
    body: JSON.stringify(body),
  });

  return normalizeProfileResponse(response);
}
import {
  apiRequest,
  ApiError,
  getApiBaseUrl,
  resolveEndpoint,
} from "@/services/api";

export interface PatientRecord {
  id: string;
  initials: string;
  name: string;
  nationalId: string;
  phone?: string;
  lastVisit: string | null;
  avatarTone: string;
}

export interface CreatePatientPayload {
  name: string;
  nationalId: string;
  phone: string;
  age: number;
  gender: "male" | "female";
  address?: string;
}

export interface DoctorOption {
  id: string;
  initials: string;
  name: string;
  specialty: string;
  fee: number;
  avatarBg: string;
  isActive?: boolean;
}

export interface CreateAppointmentPayload {
  patientId: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  fee: number;
}

export interface CreatedAppointmentResult {
  id: string | null;
  invoiceId: string | null;
  raw: unknown;
}

const PATIENT_AVATAR_TONES = [
  "bg-[#FDE3B4] text-[#6B4200]",
  "bg-[#D3F1EC] text-[#0B4D46]",
  "bg-[#E0DCF8] text-[#33307A]",
  "bg-[#F8D9D7] text-[#7D211D]",
  "bg-[#DCEBD2] text-[#2F4A25]",
  "bg-[#BFEEE6] text-[#0B4D46]",
];

const DOCTOR_AVATAR_STYLES = [
  "bg-teal-100 text-teal-800",
  "bg-indigo-100 text-indigo-700",
  "bg-rose-100 text-rose-700",
  "bg-lime-100 text-lime-800",
];

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function getInitials(name: string, stripDoctorPrefix = false): string {
  const cleaned = stripDoctorPrefix
    ? name.replace(/^(dr\.?|د\.?)\s+/i, "").trim()
    : name.trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return stripDoctorPrefix ? "DR" : "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatDateLabel(rawDate: unknown): string | null {
  if (typeof rawDate !== "string" || !rawDate.trim()) return null;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate.trim();

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function extractList(
  raw: unknown,
  preferredKeys: string[]
): Record<string, unknown>[] {
  if (Array.isArray(raw)) {
    return raw.filter(
      (item): item is Record<string, unknown> => asRecord(item) !== null
    );
  }

  const root = asRecord(raw);
  if (!root) return [];

  if (Array.isArray(root.data)) {
    return root.data.filter(
      (item): item is Record<string, unknown> => asRecord(item) !== null
    );
  }

  const nestedData = asRecord(root.data);
  if (nestedData) {
    for (const key of ["data", ...preferredKeys, "items"]) {
      const candidate = nestedData[key];
      if (Array.isArray(candidate)) {
        return candidate.filter(
          (item): item is Record<string, unknown> => asRecord(item) !== null
        );
      }
    }
  }

  for (const key of preferredKeys) {
    const candidate = root[key];
    if (Array.isArray(candidate)) {
      return candidate.filter(
        (item): item is Record<string, unknown> => asRecord(item) !== null
      );
    }
  }

  return [];
}

function normalizePatient(
  item: Record<string, unknown>,
  index: number
): PatientRecord | null {
  const rawId = item.id;
  const id =
    typeof rawId === "string" || typeof rawId === "number"
      ? String(rawId).trim()
      : "";

  if (!id) return null;

  const name =
    (typeof item.name === "string" && item.name.trim()) ||
    (typeof item.full_name === "string" && item.full_name.trim()) ||
    (typeof item.fullName === "string" && item.fullName.trim()) ||
    "Patient";

  const rawNationalId =
    item.national_id ?? item.nationalId ?? item.nationalID ?? "";
  const nationalId =
    typeof rawNationalId === "string" || typeof rawNationalId === "number"
      ? String(rawNationalId).trim()
      : "";

  const rawLastVisit =
    item.last_visit ?? item.lastVisit ?? item.last_visit_at ?? null;

  return {
    id,
    initials: getInitials(name),
    name,
    nationalId,
    phone: typeof item.phone === "string" ? item.phone : undefined,
    lastVisit: formatDateLabel(rawLastVisit),
    avatarTone: PATIENT_AVATAR_TONES[index % PATIENT_AVATAR_TONES.length],
  };
}

function parseIsActive(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    return !["false", "0", "no"].includes(value.trim().toLowerCase());
  }
  return true;
}

function normalizeDoctor(
  item: Record<string, unknown>,
  index: number
): DoctorOption | null {
  const rawId = item.id;
  const id =
    typeof rawId === "string" || typeof rawId === "number"
      ? String(rawId).trim()
      : "";

  if (!id) return null;

  const name =
    (typeof item.name === "string" && item.name.trim()) ||
    (typeof item.full_name === "string" && item.full_name.trim()) ||
    "Doctor";

  const specialty =
    typeof item.specialty === "string" && item.specialty.trim()
      ? item.specialty.trim()
      : "General";

  const rawFee = item.consultation_fee ?? item.consultationFee ?? item.fee;
  const parsedFee =
    typeof rawFee === "number"
      ? rawFee
      : typeof rawFee === "string" && rawFee.trim()
        ? Number(rawFee)
        : NaN;
  const fee = Number.isFinite(parsedFee) && parsedFee >= 0 ? parsedFee : 0;

  return {
    id,
    initials: getInitials(name, true),
    name,
    specialty,
    fee,
    avatarBg: DOCTOR_AVATAR_STYLES[index % DOCTOR_AVATAR_STYLES.length],
    isActive: parseIsActive(item.is_active ?? item.isActive),
  };
}

function ensureConfigured(override: string | undefined): void {
  if (!override?.trim() && !getApiBaseUrl()) {
    throw new Error("API URL is not configured.");
  }
}

export async function getRecentPatients(
  signal?: AbortSignal
): Promise<PatientRecord[]> {
  const override = process.env.NEXT_PUBLIC_PATIENTS_ENDPOINT;
  ensureConfigured(override);

  const endpoint = resolveEndpoint(override, "/patients");
  const response = await apiRequest<unknown>(endpoint, {
    method: "GET",
    signal,
  });

  return extractList(response, ["patients"])
    .map((item, idx) => normalizePatient(item, idx))
    .filter((patient): patient is PatientRecord => patient !== null);
}

export async function searchPatientsByNationalId(
  nationalId: string,
  signal?: AbortSignal
): Promise<PatientRecord[]> {
  const cleanedId = nationalId.trim();
  if (!/^\d{14}$/.test(cleanedId)) {
    return [];
  }

  const override = process.env.NEXT_PUBLIC_PATIENTS_SEARCH_ENDPOINT;
  ensureConfigured(override);

  const baseEndpoint = resolveEndpoint(override, "/patients/search");
  const separator = baseEndpoint.includes("?") ? "&" : "?";
  const url = `${baseEndpoint}${separator}national_id=${encodeURIComponent(cleanedId)}`;

  try {
    const response = await apiRequest<unknown>(url, {
      method: "GET",
      signal,
    });
    const list = extractList(response, ["patients"])
      .map((item, idx) => normalizePatient(item, idx))
      .filter((patient): patient is PatientRecord => patient !== null);

    if (list.length > 0) return list;

    const root = asRecord(response);
    const single = asRecord(root?.data) ?? root;
    const normalized = single ? normalizePatient(single, 0) : null;
    return normalized ? [normalized] : [];
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function createPatient(
  payload: CreatePatientPayload
): Promise<PatientRecord> {
  const override = process.env.NEXT_PUBLIC_PATIENTS_ENDPOINT;
  ensureConfigured(override);

  const endpoint = resolveEndpoint(override, "/patients");

  const response = await apiRequest<unknown>(endpoint, {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      national_id: payload.nationalId,
      phone: payload.phone,
      age: payload.age,
      gender: payload.gender,
      ...(payload.address ? { address: payload.address } : {}),
    }),
  });

  const root = asRecord(response);
  const body = asRecord(root?.data) ?? root;
  const patientObj = asRecord(body?.patient) ?? body;
  const normalized = patientObj ? normalizePatient(patientObj, 0) : null;

  if (!normalized) {
    throw new Error("Patient was created, but server returned an unexpected format.");
  }

  return normalized;
}

export async function getDoctors(
  signal?: AbortSignal
): Promise<DoctorOption[]> {
  const override = process.env.NEXT_PUBLIC_DOCTORS_ENDPOINT;
  ensureConfigured(override);

  const endpoint = resolveEndpoint(override, "/doctors");
  const response = await apiRequest<unknown>(endpoint, {
    method: "GET",
    signal,
  });

  return extractList(response, ["doctors"])
    .map((item, idx) => normalizeDoctor(item, idx))
    .filter(
      (doctor): doctor is DoctorOption =>
        doctor !== null && doctor.isActive !== false
    );
}

export async function createAppointment(
  payload: CreateAppointmentPayload
): Promise<CreatedAppointmentResult> {
  const override = process.env.NEXT_PUBLIC_APPOINTMENTS_ENDPOINT;
  ensureConfigured(override);

  const endpoint = resolveEndpoint(override, "/appointments");

  const response = await apiRequest<unknown>(endpoint, {
    method: "POST",
    body: JSON.stringify({
      patient_id: payload.patientId,
      doctor_id: payload.doctorId,
      appointment_date: payload.date,
      appointment_time: payload.time,
      consultation_fee: payload.fee,
    }),
  });

  const root = asRecord(response);
  const body = asRecord(root?.data) ?? root ?? {};
  const appointmentObj = asRecord(body.appointment) ?? body;
  const invoiceObj = asRecord(body.invoice);

  const rawId = appointmentObj.id ?? body.appointment_id;
  const rawInvoiceId = body.invoice_id ?? body.invoiceId ?? invoiceObj?.id;

  return {
    id:
      typeof rawId === "string" || typeof rawId === "number"
        ? String(rawId)
        : null,
    invoiceId:
      typeof rawInvoiceId === "string" || typeof rawInvoiceId === "number"
        ? String(rawInvoiceId)
        : null,
    raw: response,
  };
}
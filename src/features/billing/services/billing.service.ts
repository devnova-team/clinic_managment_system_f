import {
  apiRequest,
  ApiError,
  getApiBaseUrl,
  resolveEndpoint,
} from "@/services/api";

export type BillingInvoiceStatus =
  | "Draft"
  | "Paid"
  | "Refund due"
  | "Refunded";

export interface BillingInvoiceItem {
  id: string;
  invoiceNumber: string;
  patientInitials: string;
  patientName: string;
  avatarTone: string;
  doctor: string;
  time: string;
  amount: number;
  status: BillingInvoiceStatus;
}

export interface BillingInvoiceDetail extends BillingInvoiceItem {
  clinicName: string | null;
  nationalId: string | null;
  specialty: string | null;
  issuedDate: string | null;
  visitDate: string | null;
  visitType: "Booked appointment" | "Emergency walk-in" | null;
}

export interface RefundInvoiceResult {
  id: string;
  status: BillingInvoiceStatus;
  raw: unknown;
}

const AVATAR_TONES = [
  "bg-[#D3F1EC] text-[#0B4D46]",
  "bg-[#FDE3B4] text-[#6B4200]",
  "bg-[#BFEEE6] text-[#0B4D46]",
  "bg-[#DCEBD2] text-[#2F4A25]",
  "bg-[#E0DCF8] text-[#33307A]",
  "bg-[#F8D9D7] text-[#7D211D]",
];

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  return null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatTime(rawTime: unknown): string {
  if (typeof rawTime !== "string" || !rawTime.trim()) return "—";
  const value = rawTime.trim();

  const clockMatch = value.match(/^(\d{1,2}:\d{2})(?::\d{2})?$/);
  if (clockMatch) return clockMatch[1].padStart(5, "0");

  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(parsed);
  }

  return value;
}

function formatDateLabel(rawDate: unknown): string | null {
  if (typeof rawDate !== "string" || !rawDate.trim()) return null;
  const value = rawDate.trim();
  const dateOnlyMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const parsed = dateOnlyMatch
    ? new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3])
      )
    : new Date(value);

  if (Number.isNaN(parsed.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function normalizeStatus(rawStatus: unknown): BillingInvoiceStatus {
  if (typeof rawStatus !== "string") return "Draft";
  const cleaned = rawStatus.trim().toLowerCase().replace(/[\s-]+/g, "_");

  if (cleaned === "paid" || cleaned === "completed" || cleaned === "settled") {
    return "Paid";
  }
  if (cleaned === "refunded" || cleaned === "reversed") {
    return "Refunded";
  }
  if (
    cleaned === "refund_due" ||
    cleaned === "refund_pending" ||
    cleaned === "pending_refund" ||
    cleaned === "cancelled" ||
    cleaned === "canceled"
  ) {
    return "Refund due";
  }

  return "Draft";
}

function extractList(raw: unknown): Record<string, unknown>[] {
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
    for (const key of ["data", "invoices", "items"]) {
      const candidate = nestedData[key];
      if (Array.isArray(candidate)) {
        return candidate.filter(
          (item): item is Record<string, unknown> => asRecord(item) !== null
        );
      }
    }
  }

  for (const key of ["invoices", "items"]) {
    const candidate = root[key];
    if (Array.isArray(candidate)) {
      return candidate.filter(
        (item): item is Record<string, unknown> => asRecord(item) !== null
      );
    }
  }

  return [];
}

function normalizeInvoice(
  item: Record<string, unknown>,
  index: number
): BillingInvoiceItem | null {
  const rawId = item.id;
  const id =
    typeof rawId === "string" || typeof rawId === "number"
      ? String(rawId).trim()
      : "";

  if (!id) return null;

  const patientObj = asRecord(item.patient);
  const doctorObj = asRecord(item.doctor);
  const appointmentObj = asRecord(item.appointment);

  const invoiceNumber =
    asNonEmptyString(
      item.invoice_number ?? item.invoiceNumber ?? item.number ?? item.reference
    ) ?? id;

  const patientName =
    asNonEmptyString(item.patient_name) ??
    asNonEmptyString(item.patientName) ??
    asNonEmptyString(patientObj?.name) ??
    asNonEmptyString(patientObj?.full_name) ??
    "Patient";

  const doctor =
    asNonEmptyString(item.doctor_name) ??
    asNonEmptyString(item.doctorName) ??
    asNonEmptyString(doctorObj?.name) ??
    asNonEmptyString(doctorObj?.full_name) ??
    asNonEmptyString(item.doctor) ??
    "Doctor";

  const time = formatTime(
    item.appointment_time ??
      item.visit_time ??
      item.time ??
      appointmentObj?.appointment_time ??
      appointmentObj?.time ??
      item.issued_at ??
      item.created_at
  );

  const rawAmount =
    item.amount ??
    item.total_amount ??
    item.total ??
    item.consultation_fee ??
    item.fee;
  const parsedAmount =
    typeof rawAmount === "number"
      ? rawAmount
      : typeof rawAmount === "string" && rawAmount.trim() !== ""
        ? Number(rawAmount.trim())
        : NaN;
  const amount =
    Number.isFinite(parsedAmount) && parsedAmount >= 0 ? parsedAmount : 0;

  return {
    id,
    invoiceNumber,
    patientInitials: getInitials(patientName),
    patientName,
    avatarTone: AVATAR_TONES[index % AVATAR_TONES.length],
    doctor,
    time,
    amount,
    status: normalizeStatus(item.status ?? item.payment_status),
  };
}

function normalizeInvoiceDetail(
  item: Record<string, unknown>,
  index: number
): BillingInvoiceDetail | null {
  const base = normalizeInvoice(item, index);
  if (!base) return null;

  const clinicObj = asRecord(item.clinic);
  const patientObj = asRecord(item.patient);
  const doctorObj = asRecord(item.doctor);
  const appointmentObj = asRecord(item.appointment);

  const clinicName =
    asNonEmptyString(item.clinic_name) ?? asNonEmptyString(clinicObj?.name);

  const rawNationalId =
    item.national_id ??
    item.nationalId ??
    patientObj?.national_id ??
    patientObj?.nationalId;
  const nationalId =
    typeof rawNationalId === "string" || typeof rawNationalId === "number"
      ? String(rawNationalId).trim() || null
      : null;

  const specialty =
    asNonEmptyString(item.specialty) ??
    asNonEmptyString(item.doctor_specialty) ??
    asNonEmptyString(doctorObj?.specialty);

  const issuedDate = formatDateLabel(
    item.issued_at ?? item.issuedDate ?? item.created_at
  );

  const visitDate = formatDateLabel(
    item.visit_date ??
      item.visitDate ??
      item.appointment_date ??
      appointmentObj?.appointment_date ??
      appointmentObj?.date
  );

  const rawVisitType = asNonEmptyString(
    item.visit_type ?? item.visitType ?? appointmentObj?.type
  )?.toLowerCase();

  let visitType: BillingInvoiceDetail["visitType"] = null;
  if (
    rawVisitType &&
    (rawVisitType.includes("emergency") || rawVisitType.includes("walk"))
  ) {
    visitType = "Emergency walk-in";
  } else if (
    rawVisitType &&
    (rawVisitType.includes("book") || rawVisitType.includes("appointment"))
  ) {
    visitType = "Booked appointment";
  } else if (appointmentObj !== null) {
    visitType = "Booked appointment";
  }

  return {
    ...base,
    clinicName,
    nationalId,
    specialty,
    issuedDate,
    visitDate,
    visitType,
  };
}

function ensureConfigured(override: string | undefined): void {
  if (!override?.trim() && !getApiBaseUrl()) {
    throw new Error("API URL is not configured.");
  }
}

export async function getInvoices(
  signal?: AbortSignal
): Promise<BillingInvoiceItem[]> {
  const override = process.env.NEXT_PUBLIC_INVOICES_ENDPOINT;
  ensureConfigured(override);

  const endpoint = resolveEndpoint(override, "/invoices");
  const response = await apiRequest<unknown>(endpoint, {
    method: "GET",
    signal,
  });

  return extractList(response)
    .map((item, idx) => normalizeInvoice(item, idx))
    .filter((inv): inv is BillingInvoiceItem => inv !== null);
}

export async function getInvoiceById(
  invoiceId: string,
  signal?: AbortSignal
): Promise<BillingInvoiceDetail | null> {
  const targetId = invoiceId.trim();
  if (!targetId) return null;

  const detailOverride =
    process.env.NEXT_PUBLIC_INVOICE_DETAIL_ENDPOINT?.trim();
  const invoicesOverride = process.env.NEXT_PUBLIC_INVOICES_ENDPOINT;
  ensureConfigured(detailOverride || invoicesOverride);

  if (detailOverride) {
    const endpoint = detailOverride.replace(
      "{id}",
      encodeURIComponent(targetId)
    );
    try {
      const response = await apiRequest<unknown>(endpoint, {
        method: "GET",
        signal,
      });
      const root = asRecord(response);
      const body = asRecord(root?.data) ?? root;
      const invoiceObj = asRecord(body?.invoice) ?? body;
      return invoiceObj ? normalizeInvoiceDetail(invoiceObj, 0) : null;
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  const endpoint = resolveEndpoint(invoicesOverride, "/invoices");
  const response = await apiRequest<unknown>(endpoint, {
    method: "GET",
    signal,
  });

  const list = extractList(response);
  const matchedIndex = list.findIndex((item) => {
    const rawId = item.id;
    const id =
      typeof rawId === "string" || typeof rawId === "number"
        ? String(rawId).trim()
        : "";
    const invoiceNo =
      asNonEmptyString(
        item.invoice_number ??
          item.invoiceNumber ??
          item.number ??
          item.reference
      ) ?? "";

    return id === targetId || (invoiceNo !== "" && invoiceNo === targetId);
  });

  if (matchedIndex === -1) return null;
  return normalizeInvoiceDetail(list[matchedIndex], matchedIndex);
}

export async function refundInvoice(
  invoiceId: string
): Promise<RefundInvoiceResult> {
  const refundOverride = process.env.NEXT_PUBLIC_INVOICE_REFUND_ENDPOINT?.trim();
  const invoicesOverride = process.env.NEXT_PUBLIC_INVOICES_ENDPOINT;
  ensureConfigured(refundOverride || invoicesOverride);

  const encodedId = encodeURIComponent(invoiceId);
  const baseInvoices = resolveEndpoint(invoicesOverride, "/invoices").replace(
    /\/+$/,
    ""
  );
  const endpoint = refundOverride
    ? refundOverride.replace("{id}", encodedId)
    : `${baseInvoices}/${encodedId}/refund`;

  const response = await apiRequest<unknown>(endpoint, {
    method: "POST",
  });

  const root = asRecord(response);
  const body = asRecord(root?.data) ?? root ?? {};
  const invoiceObj = asRecord(body.invoice) ?? body;
  const status =
    invoiceObj.status !== undefined || invoiceObj.payment_status !== undefined
      ? normalizeStatus(invoiceObj.status ?? invoiceObj.payment_status)
      : "Refunded";

  return {
    id: invoiceId,
    status,
    raw: response,
  };
}
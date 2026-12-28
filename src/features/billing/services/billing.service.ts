import {
  apiRequest,
  getApiBaseUrl,
  resolveEndpoint,
} from "@/services/api";

export type BillingInvoiceStatus = "Paid" | "Refund due" | "Refunded";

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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatTime(rawTime: unknown): string {
  if (typeof rawTime !== "string" || !rawTime.trim()) return "—";
  const value = rawTime.trim();

  // لو بصيغة HH:mm أو HH:mm:ss
  const clockMatch = value.match(/^(\d{1,2}:\d{2})(?::\d{2})?$/);
  if (clockMatch) return clockMatch[1].padStart(5, "0");

  // لو بصيغة ISO Date/Time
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

function normalizeStatus(rawStatus: unknown): BillingInvoiceStatus {
  if (typeof rawStatus !== "string") return "Refund due";
  const cleaned = rawStatus.trim().toLowerCase().replace(/[\s-]+/g, "_");

  if (cleaned === "paid" || cleaned === "completed" || cleaned === "settled") {
    return "Paid";
  }
  if (cleaned === "refunded" || cleaned === "reversed") {
    return "Refunded";
  }
  // أي حالة معلّقة أو ملغاة تتحسب Refund due مؤقتًا عشان ما تزوّدش مبلغ التحصيل بالغلط
  return "Refund due";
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

  const rawInvoiceNo =
    item.invoice_number ?? item.invoiceNumber ?? item.number ?? item.reference;
  const invoiceNumber =
    typeof rawInvoiceNo === "string" && rawInvoiceNo.trim()
      ? rawInvoiceNo.trim()
      : id;

  const patientName =
    (typeof item.patient_name === "string" && item.patient_name.trim()) ||
    (typeof item.patientName === "string" && item.patientName.trim()) ||
    (typeof patientObj?.name === "string" && patientObj.name.trim()) ||
    (typeof patientObj?.full_name === "string" && patientObj.full_name.trim()) ||
    "Patient";

  const doctor =
    (typeof item.doctor_name === "string" && item.doctor_name.trim()) ||
    (typeof item.doctorName === "string" && item.doctorName.trim()) ||
    (typeof doctorObj?.name === "string" && doctorObj.name.trim()) ||
    (typeof doctorObj?.full_name === "string" && doctorObj.full_name.trim()) ||
    (typeof item.doctor === "string" && item.doctor.trim()) ||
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
    item.amount ?? item.total_amount ?? item.total ?? item.consultation_fee ?? item.fee;
  const parsedAmount =
    typeof rawAmount === "number" ? rawAmount : Number(rawAmount);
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

function ensureConfigured(override: string | undefined): void {
  if (!override?.trim() && !getApiBaseUrl()) {
    throw new Error("API URL is not configured.");
  }
}

export async function getInvoices(): Promise<BillingInvoiceItem[]> {
  const override = process.env.NEXT_PUBLIC_INVOICES_ENDPOINT;
  ensureConfigured(override);

  const endpoint = resolveEndpoint(override, "/invoices");
  const response = await apiRequest<unknown>(endpoint, { method: "GET" });

  return extractList(response)
    .map((item, idx) => normalizeInvoice(item, idx))
    .filter((inv): inv is BillingInvoiceItem => inv !== null);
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
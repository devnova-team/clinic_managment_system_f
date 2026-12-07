export type InvoiceStatus = 'Paid' | 'Refund due' | 'Refunded';

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  patientInitials: string;
  patientName: string;
  nationalId: string;
  avatarTone: string;
  doctor: string;
  specialty: string;
  issuedDate: string;
  visitDate: string;
  time: string;
  amount: number;
  status: InvoiceStatus;
  visitType: 'Booked appointment' | 'Emergency walk-in';
}

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: '8',
    invoiceNumber: 'INV-271026-008',
    patientInitials: 'DF',
    patientName: 'Dina Farouk',
    nationalId: '30105050108901',
    avatarTone: 'bg-[#D3F1EC] text-[#0B4D46]',
    doctor: 'Dr. Amr Hassan',
    specialty: 'Internal Medicine',
    issuedDate: '27 Oct 2026',
    visitDate: '27 Oct 2026',
    time: '12:30',
    amount: 300,
    status: 'Paid',
    visitType: 'Booked appointment',
  },
  {
    id: '7',
    invoiceNumber: 'INV-271026-007',
    patientInitials: 'TS',
    patientName: 'Tarek Samy',
    nationalId: '29406060107890',
    avatarTone: 'bg-[#FDE3B4] text-[#6B4200]',
    doctor: 'Dr. Amr Hassan',
    specialty: 'Internal Medicine',
    issuedDate: '27 Oct 2026',
    visitDate: '27 Oct 2026',
    time: '12:00',
    amount: 300,
    status: 'Paid',
    visitType: 'Booked appointment',
  },
  {
    id: '6',
    invoiceNumber: 'INV-271026-006',
    patientInitials: 'HM',
    patientName: 'Hana Mostafa',
    nationalId: '29909090106789',
    avatarTone: 'bg-[#BFEEE6] text-[#0B4D46]',
    doctor: 'Dr. Layla Samir',
    specialty: 'Dermatology',
    issuedDate: '27 Oct 2026',
    visitDate: '27 Oct 2026',
    time: '11:30',
    amount: 250,
    status: 'Refund due',
    visitType: 'Booked appointment',
  },
  {
    id: '5',
    invoiceNumber: 'INV-271026-005',
    patientInitials: 'OK',
    patientName: 'Omar Khaled',
    nationalId: '29512200102345',
    avatarTone: 'bg-[#D3F1EC] text-[#0B4D46]',
    doctor: 'Dr. Amr Hassan',
    specialty: 'Internal Medicine',
    issuedDate: '27 Oct 2026',
    visitDate: '27 Oct 2026',
    time: '11:00',
    amount: 300,
    status: 'Paid',
    visitType: 'Booked appointment',
  },
  {
    id: '4',
    invoiceNumber: 'INV-271026-004',
    patientInitials: 'SI',
    patientName: 'Salma Ibrahim',
    nationalId: '30204250105678',
    avatarTone: 'bg-[#DCEBD2] text-[#2F4A25]',
    doctor: 'Dr. Layla Samir',
    specialty: 'Dermatology',
    issuedDate: '27 Oct 2026',
    visitDate: '27 Oct 2026',
    time: '10:30',
    amount: 250,
    status: 'Paid',
    visitType: 'Booked appointment',
  },
  {
    id: '3',
    invoiceNumber: 'INV-271026-003',
    patientInitials: 'NA',
    patientName: 'Nour Ali',
    nationalId: '30001010103456',
    avatarTone: 'bg-[#E0DCF8] text-[#33307A]',
    doctor: 'Dr. Amr Hassan',
    specialty: 'Internal Medicine',
    issuedDate: '27 Oct 2026',
    visitDate: '27 Oct 2026',
    time: '10:00',
    amount: 300,
    status: 'Paid',
    visitType: 'Booked appointment',
  },
  {
    id: '2',
    invoiceNumber: 'INV-271026-002',
    patientInitials: 'YA',
    patientName: 'Youssef Adel',
    nationalId: '29707120104567',
    avatarTone: 'bg-[#F8D9D7] text-[#7D211D]',
    doctor: 'Dr. Layla Samir',
    specialty: 'Dermatology',
    issuedDate: '27 Oct 2026',
    visitDate: '27 Oct 2026',
    time: '09:30',
    amount: 250,
    status: 'Paid',
    visitType: 'Booked appointment',
  },
  {
    id: '1',
    invoiceNumber: 'INV-271026-001',
    patientInitials: 'MH',
    patientName: 'Mariam Hassan',
    nationalId: '29803150101234',
    avatarTone: 'bg-[#FDE3B4] text-[#6B4200]',
    doctor: 'Dr. Amr Hassan',
    specialty: 'Internal Medicine',
    issuedDate: '27 Oct 2026',
    visitDate: '27 Oct 2026',
    time: '09:00',
    amount: 300,
    status: 'Paid',
    visitType: 'Booked appointment',
  },
];
// ... (نفس تعريف InvoiceRecord و INITIAL_INVOICES الموجودين لديك)

const STORAGE_KEY = 'clinic_invoices_v1';

export interface CreateBookingInvoiceInput {
  patientName: string;
  nationalId: string;
  doctor: string;
  specialty: string;
  visitDate: string;
  time: string;
  amount: number;
  visitType?: 'Booked appointment' | 'Emergency walk-in';
}

export function getAllInvoices(): InvoiceRecord[] {
  if (typeof window === 'undefined') return INITIAL_INVOICES;
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as InvoiceRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // تجاهل أخطاء التخزين المؤقت والعودة للبيانات الافتراضية
  }
  return INITIAL_INVOICES;
}

export function getInvoiceById(id?: string): InvoiceRecord {
  const list = getAllInvoices();
  if (id) {
    const found = list.find((item) => item.id === id);
    if (found) return found;
  }
  return list[0];
}

export function createInvoiceFromBooking(
  input: CreateBookingInvoiceInput
): InvoiceRecord {
  const currentList = getAllInvoices();
  const nextNumericId =
    currentList.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) +
    1;

  const paddedNumber = String(nextNumericId).padStart(3, '0');
  const initials = input.patientName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const newInvoice: InvoiceRecord = {
    id: String(nextNumericId),
    invoiceNumber: `INV-271026-${paddedNumber}`,
    patientInitials: initials || 'PT',
    patientName: input.patientName,
    nationalId: input.nationalId || '—',
    avatarTone: 'bg-[#D3F1EC] text-[#0B4D46]',
    doctor: input.doctor,
    specialty: input.specialty,
    issuedDate: input.visitDate,
    visitDate: input.visitDate,
    time: input.time,
    amount: Number(input.amount) || 0,
    status: 'Paid',
    visitType: input.visitType ?? 'Booked appointment',
  };

  if (typeof window !== 'undefined') {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([newInvoice, ...currentList])
      );
    } catch {
      // ignore storage quota errors
    }
  }

  return newInvoice;
}
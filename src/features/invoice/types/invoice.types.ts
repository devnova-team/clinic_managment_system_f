export type InvoiceStatus = 'Paid' | 'Refund due' | 'Refunded';

export type VisitType = 'Booked appointment' | 'Emergency walk-in';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId?: string;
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
  visitType: VisitType;
}

export interface BillingSummaryStats {
  collectedAmount: number;
  totalInvoices: number;
  refundsPending: number;
}
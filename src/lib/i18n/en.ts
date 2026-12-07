export const en: Record<string, string> = {
  // Navigation
  navigation: "Navigation",
  sys: "Clinic Management System",
  logout: "Logout",
  previewAs: "Preview as",
  nav_reception: "Reception & Booking",
  nav_queue: "Queue",
  nav_billing: "Billing",
  nav_profile: "Profile",
  nav_mydash: "My Dashboard",
  nav_consult: "Consultation",
  nav_dash: "Dashboard",

  // Roles
  r_owner: "Owner",
  r_reception: "Reception",
  r_doctor: "Doctor",

  // Dashboard (Doctor's)
  dd_sub: "Your cases today at a glance",
  openCase: "Open case",
  casesToday: "Cases today",
  cases: "cases",
  entered: "Entered",
  remaining: "Remaining",
  cancelledL: "Cancelled",
  ofN: "of",
  dayProgress: "Day progress",
  todayCases: "Today's cases",
  noCases: "No cases today.",
  colTime: "Time",
  colName: "Patient name",
  colStatus: "Status",
  waiting: "Waiting",
  syndNo: "Syndicate no.",
  sp_amr: "Internal Medicine",

  // Statuses Doctor Dashboard
  st_consult: "In Consultation",
  st_cancelled: "Cancelled",
  st_scheduled: "Scheduled",
  st_checked: "Checked-In",
  st_completed: "Completed",

  // Consultation
  c_title: "Consultation & Prescription",
  c_sub: "Doctor workspace for the selected patient",
  patient: "Patient",
  apptLbl: "Appointment",
  inRoom: "In room",
  medHistory: "Medical History",
  consultation: "Consultation",
  diagnosis: "Diagnosis",
  diagPh: "Enter diagnosis",
  notes: "Notes",
  notesPh: "Enter consultation notes",
  prescription: "Prescription",
  medication: "Medication",
  dose: "Dose",
  qty: "Quantity",
  medPh: "Medication",
  dosePh: "Dose and duration",
  addMed: "Add medication",
  delMed: "Remove medication",
  noMeds: "No medications on this prescription.",
  savePx: "Save prescription",
  complete: "Complete consultation",
  savedToast: "Prescription saved.",
  noOpen: "No open case",
  noOpenD: "Open a patient from My Dashboard to start a consultation.",

  // Statuses  Owner Queue
  st_Scheduled: "Scheduled",
  st_CheckedIn: "Checked-In",
  st_InConsultation: "In Consultation",
  st_Completed: "Completed",
  st_Cancelled: "Cancelled",

  // Queue Stats Subtitles
  stat_desc_scheduled: "waiting to arrive",
  stat_desc_checked: "in the waiting room",
  stat_desc_consult: "with the doctor",
  stat_desc_completed: "visit finished",
  stat_desc_cancelled: "to be refunded",

  // Statistics Cards
  stat_revenue_title: "REVENUE",
  stat_revenue_sub: "Collected in the last 7 days",
  stat_attendance_title: "ATTENDANCE",
  stat_attendance_sub: "of booked visits attended",
  stat_doctors_title: "DOCTORS",
  stat_doctors_sub: "Most visits: Dr. Amr Hassan, 82 patients seen",

  // Dashboard (Owner)
  do_sub: "Revenue, attendance, and doctor performance",
  //Queue
  q_sub:
    "Daily appointments. Reception chooses the next step for each patient.",

  // Attendance & Performance
  att_title: "Attendance",
  att_period: "last 7 days",
  att_attended: "Attended",
  att_noshow: "No-show",
  att_cancelled: "Cancelled",
  doc_perf_title: "Doctor performance",
  doc_perf_sub: "Patients seen · last 7 days",
  min_avg: "min avg",
  patients: "patients",

  // Table & Actions
  col_time: "Time",
  col_patient: "Patient",
  col_doctor: "Doctor",
  col_status: "Status",
  col_progress: "Progress",
  col_actions: "Actions",
  act_checkin: "Check-in",
  act_start: "Start consultation",
  act_refund: "Go to billing · refund",
  act_cancel: "Cancel",

  // Charts
  revenue_by_day: "Revenue by day",
  egp_thousands: "EGP thousands",
  booked_visits: "booked visits",
  table_view_content: "Table View Content",

  range_today: "Today",
  range_7days: "7 days",
  range_30days: "30 days",

  view_only: "View only",

  queue_hint_msg:
    "Check-in leads to Start consultation. Cancel leads to Billing, where the patient gets the money back.",

  daily_queue: "Daily Queue",
  appointments_label: "appointments",
}
export type Locale = 'en' | 'ar';

export const billingDictionary = {
  en: {
    dir: 'ltr' as const,
    header: {
      title: 'Billing',
      subtitle: 'Invoices and refunds',
      dateLabel: 'Tue, 27 Oct 2026',
    },
    cards: {
      collected: 'COLLECTED',
      invoices: 'INVOICES',
      refundsPending: 'REFUNDS PENDING',
      currency: 'EGP',
    },
    table: {
      invoice: 'INVOICE',
      patientName: 'PATIENT NAME',
      doctor: 'DOCTOR',
      time: 'TIME',
      amount: 'AMOUNT',
      status: 'STATUS',
      currency: 'EGP',
      statusLabels: {
        Paid: 'Paid',
        'Refund due': 'Refund due',
        Refunded: 'Refunded',
      },
      actions: {
        view: 'View',
        refundPatient: 'Refund patient',
      },
    },
    alerts: {
      invoiceDetails: (inv: {
        invoiceNumber: string;
        patientName: string;
        doctor: string;
        amount: number;
      }) =>
        `Invoice: ${inv.invoiceNumber}\nPatient: ${inv.patientName}\nDoctor: ${inv.doctor}\nAmount: ${inv.amount} EGP`,
    },
  }
};
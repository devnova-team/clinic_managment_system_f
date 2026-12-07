export const ar: Record<string, string> = {
  // Navigation
  navigation: "التنقل",
  sys: "نظام إدارة العيادة",
  logout: "تسجيل الخروج",
  previewAs: "معاينة كـ",
  nav_reception: "الاستقبال والحجز",
  nav_queue: "الطابور",
  nav_billing: "الفواتير",
  nav_profile: "الملف الشخصي",
  nav_mydash: "لوحتي",
  nav_consult: "الكشف",
  nav_dash: "لوحة التحكم",

  // Roles
  r_owner: "مالك",
  r_reception: "استقبال",
  r_doctor: "طبيب",

  // Dashboard
  dd_sub: "حالاتك اليوم في لمحة",
  openCase: "فتح الحالة",
  casesToday: "حالات اليوم",
  cases: "حالة",
  entered: "تم الكشف",
  remaining: "المتبقي",
  cancelledL: "ملغي",
  ofN: "من",
  dayProgress: "تقدم اليوم",
  todayCases: "حالات اليوم",
  noCases: "لا توجد حالات اليوم.",
  colTime: "الوقت",
  colName: "اسم المريض",
  colStatus: "الحالة",
  waiting: "في الانتظار",
  syndNo: "رقم النقابة",
  sp_amr: "الباطنة",

  // Statuses
  st_consult: "في الكشف",
  st_cancelled: "ملغي",
  st_scheduled: "محجوز",
  st_checked: "وصل",
  st_completed: "تم",

  // Consultation
  c_title: "الكشف والروشتة",
  c_sub: "مساحة عمل الطبيب للمريض المحدد",
  patient: "المريض",
  apptLbl: "الموعد",
  inRoom: "مدة الكشف",
  medHistory: "السجل الطبي",
  consultation: "الكشف",
  diagnosis: "التشخيص",
  diagPh: "أدخل التشخيص",
  notes: "ملاحظات",
  notesPh: "أدخل ملاحظات الكشف",
  prescription: "الروشتة",
  medication: "الدواء",
  dose: "الجرعة",
  qty: "الكمية",
  medPh: "الدواء",
  dosePh: "الجرعة والمدة",
  addMed: "إضافة دواء",
  delMed: "حذف الدواء",
  noMeds: "لا توجد أدوية في هذه الروشتة.",
  savePx: "حفظ الروشتة",
  complete: "إنهاء الكشف",
  savedToast: "تم حفظ الروشتة.",
  noOpen: "لا توجد حالة مفتوحة",
  noOpenD: "افتح مريضًا من «لوحتي» لبدء الكشف.",

  // Statuses
  st_Scheduled: "محجوز",
  st_CheckedIn: "وصل للعيادة",
  st_InConsultation: "في الكشف",
  st_Completed: "مكتمل",
  st_Cancelled: "ملغي",

  // Queue Stats Subtitles
  stat_desc_scheduled: "في انتظار الوصول",
  stat_desc_checked: "في صالة الانتظار",
  stat_desc_consult: "داخل غرفة الكشف",
  stat_desc_completed: "انتهت الزيارة",
  stat_desc_cancelled: "بانتظار الاسترداد",

  // Statistics Cards
  stat_revenue_title: "الإيرادات",
  stat_revenue_sub: "تم تحصيلها في آخر 7 أيام",
  stat_attendance_title: "نسبة الحضور",
  stat_attendance_sub: "من الزيارات المحجوزة تمت",
  stat_doctors_title: "الأطباء",
  stat_doctors_sub: "الأعلى زيارة: د. عمرو حسن، كشف على 82 مريض",

  // Attendance & Performance
  att_title: "حالة الحضور",
  att_period: "آخر 7 أيام",
  att_attended: "حضر",
  att_noshow: "لم يحضر",
  att_cancelled: "ملغي",
  doc_perf_title: "أداء الأطباء",
  doc_perf_sub: "المرضى الذين تم الكشف عليهم · آخر 7 أيام",
  min_avg: "دقيقة متوسط",
  patients: "مريض",

  // Table & Actions
  col_time: "الوقت",
  col_patient: "المريض",
  col_doctor: "الطبيب",
  col_status: "الحالة",
  col_progress: "التقدم",
  col_actions: "الإجراءات",
  act_checkin: "تسجيل دخول",
  act_start: "بدء الكشف",
  act_refund: "الفواتير · استرداد",
  act_cancel: "إلغاء",

  // Charts
  revenue_by_day: "الإيرادات اليومية",
  egp_thousands: "بآلاف الجنيهات",
  booked_visits: "زيارة محجوزة",
  table_view_content: "محتوى الجدول",

  range_today: "اليوم",
  range_7days: "7 أيام",
  range_30days: "30 يوم",

  view_only: "عرض فقط",

  queue_hint_msg:
    "تسجيل الدخول يتيح بدء الكشف، بينما الإلغاء يوجه إلى الفواتير لاسترداد المريض للمبلغ.",

  daily_queue: "طابور اليوم",
  appointments_label: "مواعيد",
}

export type Locale = 'en' | 'ar';

export const billingDictionary = {
  ar: {
    dir: 'rtl' as const,
    header: {
      title: 'الفواتير والحسابات',
      subtitle: 'إدارة الفواتير والمبالغ المستردة',
      dateLabel: 'الثلاثاء، ٢٧ أكتوبر ٢٠٢٦',
    },
    cards: {
      collected: 'إجمالي المحصّل',
      invoices: 'عدد الفواتير',
      refundsPending: 'استردادات معلّقة',
      currency: 'ج.م',
    },
    table: {
      invoice: 'رقم الفاتورة',
      patientName: 'اسم المريض',
      doctor: 'الطبيب',
      time: 'الوقت',
      amount: 'المبلغ',
      status: 'الحالة',
      currency: 'ج.م',
      statusLabels: {
        Paid: 'مدفوعة',
        'Refund due': 'مستحق الاسترداد',
        Refunded: 'تم الاسترداد',
      },
      actions: {
        view: 'عرض',
        refundPatient: 'ردّ المبلغ',
      },
    },
    alerts: {
      invoiceDetails: (inv: {
        invoiceNumber: string;
        patientName: string;
        doctor: string;
        amount: number;
      }) =>
        `رقم الفاتورة: ${inv.invoiceNumber}\nالمريض: ${inv.patientName}\nالطبيب: ${inv.doctor}\nالمبلغ: ${inv.amount} ج.م`,
    },
  },
};
 

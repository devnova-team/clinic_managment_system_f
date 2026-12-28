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
        Draft: 'Draft',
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
      invoiceDetails: (invoice: { invoiceNumber: string; patientName: string }) =>
        `Invoice ${invoice.invoiceNumber} - ${invoice.patientName}`,
    },
  },
  ar: {
    dir: 'rtl' as const,
    header: {
      title: 'الفواتير والتحصيل',
      subtitle: 'إدارة الفواتير والمبالغ المستردة',
      dateLabel: 'الثلاثاء، ٢٧ أكتوبر ٢٠٢٦',
    },
    cards: {
      collected: 'إجمالي المحصّل',
      invoices: 'عدد الفواتير',
      refundsPending: 'مستردات معلّقة',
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
        Draft: 'مسودة',
        Paid: 'مدفوعة',
        'Refund due': 'مستحق الاسترداد',
        Refunded: 'تم الاسترداد',
      },
      actions: {
        view: 'عرض',
        refundPatient: 'رد المبلغ للمريض',
      },
    },
    alerts: {
      invoiceDetails: (invoice: { invoiceNumber: string; patientName: string }) =>
        `فاتورة ${invoice.invoiceNumber} - ${invoice.patientName}`,
    },
  },
};

export type BillingTranslations = typeof billingDictionary.en;
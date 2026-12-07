import React from 'react';

export type Locale = 'en' | 'ar';

const invoiceTranslations = {
  en: {
    description: 'DESCRIPTION',
    amount: 'AMOUNT',
    consultationFee: 'Consultation fee',
    currency: 'EGP',
    total: 'TOTAL',
    footerThanks: 'Thank you for choosing My Clinic.',
    footerPrintOnly: 'This invoice is for printing only.',
  },
  ar: {
    description: 'البيان',
    amount: 'المبلغ',
    consultationFee: 'رسوم الكشف الطبي',
    currency: 'ج.م',
    total: 'الإجمالي',
    footerThanks: 'شكراً لاختياركم عيادتي.',
    footerPrintOnly: 'هذه الفاتورة مخصصة للطباعة فقط.',
  },
} as const;

export interface InvoiceTableProps {
  doctor: string;
  specialty: string;
  amount: number;
  lang?: Locale;
}

export default function InvoiceTable({
  doctor,
  specialty,
  amount,
  lang = 'en',
}: InvoiceTableProps) {
  const t = invoiceTranslations[lang] ?? invoiceTranslations.en;

  return (
    <div className="mt-8">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-[#0B2A2E]">
            <th className="pb-2.5 text-start text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B6467] [dir=rtl]:tracking-normal">
              {t.description}
            </th>
            <th className="pb-2.5 text-end text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B6467] [dir=rtl]:tracking-normal">
              {t.amount}
            </th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td className="py-4 align-top text-start">
              <p className="text-sm font-bold text-[#0B2A2E]">
                {t.consultationFee}
              </p>
              <p className="mt-0.5 text-xs text-[#4B6467]">
                {doctor} &middot; {specialty}
              </p>
            </td>

            <td className="py-4 text-end align-top text-sm font-bold tabular-nums text-[#0B2A2E]">
              {amount} {t.currency}
            </td>
          </tr>
        </tbody>
      </table>

      <div className="mt-2 flex items-baseline justify-between border-t border-[#DDE6E4] pt-5">
        <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#4B6467] [dir=rtl]:tracking-normal">
          {t.total}
        </span>
        <span className="text-2xl font-extrabold tracking-tight tabular-nums text-[#0B2A2E] sm:text-[28px]">
          {amount} {t.currency}
        </span>
      </div>

      <div className="mt-8 flex flex-col justify-between gap-2 border-t border-[#DDE6E4] pt-4 text-xs text-[#4B6467] sm:flex-row sm:items-center">
        <span>{t.footerThanks}</span>
        <span>{t.footerPrintOnly}</span>
      </div>
    </div>
  );
}
import React from 'react';

export type Locale = 'en' | 'ar';

const nextStepsDictionary = {
  en: {
    title: 'What happens next',
    steps: [
      {
        title: 'Print the invoice',
        description: 'Press Print invoice and hand the paper to the patient.',
      },
      {
        title: 'Patient joins the queue',
        description: 'The appointment shows in the queue as Scheduled.',
      },
      {
        title: 'Check-in on arrival',
        description:
          'Reception checks the patient in, then starts the consultation.',
      },
    ],
  },
  ar: {
    title: 'الخطوات التالية',
    steps: [
      {
        title: 'اطبع الفاتورة',
        description: 'اضغط على طباعة الفاتورة وسلّم النسخة الورقية للمريض.',
      },
      {
        title: 'انضمام المريض لقائمة الانتظار',
        description: 'يظهر الموعد في قائمة الانتظار بحالة مجدول.',
      },
      {
        title: 'تسجيل الحضور عند الوصول',
        description: 'يقوم الاستقبال بتسجيل حضور المريض ثم بدء الكشف.',
      },
    ],
  },
} as const;

export interface InvoiceCardsProps {
  lang?: Locale;
}

export default function InvoiceCards({ lang = 'en' }: InvoiceCardsProps) {
  const t = nextStepsDictionary[lang] ?? nextStepsDictionary.en;

  return (
    <aside className="rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)] print:hidden">
      <h2 className="mb-5 text-[17px] font-extrabold text-[#0B2A2E]">
        {t.title}
      </h2>

      <ol className="space-y-5">
        {t.steps.map((step, index) => {
          const isFirst = index === 0;

          return (
            <li key={index} className="flex items-start gap-3.5">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isFirst
                    ? 'bg-[#0D7068] text-white'
                    : 'bg-[#EAF5F3] text-[#0B2A2E]'
                }`}
              >
                {index + 1}
              </span>

              <div>
                <h3 className="text-sm font-bold text-[#0B2A2E]">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4B6467]">
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
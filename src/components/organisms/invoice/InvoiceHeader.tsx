'use client';

import { useRouter } from 'next/navigation';
import Button from '@/components/atoms/Button';
import { useLocale } from '@/lib/i18n/LocaleProvider';

export default function InvoiceHeader() {
  const router = useRouter();
  const { lang, setLang } = useLocale();
  const isArabic = lang === 'ar';

  const handlePrint = () => {
    window.print();
  };

  const handleBackToReception = () => {
    router.push('/reception');
  };

  return (
    <header
      dir={isArabic ? 'rtl' : 'ltr'}
      className="flex flex-col gap-4 pb-2 lg:flex-row lg:items-center lg:justify-between print:hidden"
    >
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">
          {isArabic ? 'الفاتورة' : 'Invoice'}
        </h1>

        <p className="text-sm text-muted">
          {isArabic
            ? 'اطبعها وسلمها للمريض'
            : 'Print it and hand it to the patient'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        {/* Print Invoice */}
        <Button
          variant="none"
          size="sm"
          onClick={handlePrint}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0D7068] px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-[#0A5A53] sm:text-sm"
        >
          <svg
            className="h-4 w-4 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          <span>{isArabic ? 'اطبع الفاتورة' : 'Print invoice'}</span>
        </Button>

        {/* Back to Reception */}
        <Button
          variant="none"
          size="sm"
          onClick={handleBackToReception}
          className="inline-flex cursor-pointer items-center justify-center rounded-full border border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink shadow-2xs transition-colors hover:border-[#0D7068] hover:bg-[#EAF5F3] sm:text-sm"
        >
          {isArabic ? 'العودة إلى الاستقبال' : 'Back to reception'}
        </Button>

        {/* Language Toggle */}
        <div className="flex items-center gap-1 rounded-full border border-line bg-surface p-1 shadow-2xs">
          <Button
            variant="none"
            size="sm"
            onClick={() => setLang('en')}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
              !isArabic
                ? 'bg-[#0F6D66] text-white'
                : 'text-ink hover:bg-slate-100'
            }`}
          >
            EN
          </Button>

          <Button
            variant="none"
            size="sm"
            onClick={() => setLang('ar')}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
              isArabic
                ? 'bg-[#0F6D66] text-white'
                : 'text-ink hover:bg-slate-100'
            }`}
          >
            عربي
          </Button>
        </div>

        {/* Date Pill */}
        <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink shadow-2xs sm:text-sm">
          <svg
            className="h-4 w-4 shrink-0 text-[#0D7068]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>
            {isArabic ? 'الثلاثاء، ٢٧ أكتوبر ٢٠٢٦' : 'Tue, 27 Oct 2026'}
          </span>
        </div>
      </div>
    </header>
  );
}
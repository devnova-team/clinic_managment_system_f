"use client";

import Button from "@/components/atoms/Button";

interface BillingHeaderProps {
  lang: "en" | "ar";
  onLangChange: (lang: "en" | "ar") => void;
  t: {
    title: string;
    subtitle: string;
    dateLabel: string;
  };
}

export default function BillingHeader({
  lang,
  onLangChange,
  t,
}: BillingHeaderProps) {
  const isArabic = lang === "ar";

  return (
    <header
      dir={isArabic ? "rtl" : "ltr"}
      className="flex flex-col gap-4 pb-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[26px]">
          {t.title}
        </h1>

        <p className="text-sm text-muted">{t.subtitle}</p>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <div className="flex items-center gap-1 rounded-2xl border border-line bg-surface p-1 shadow-2xs">
          <Button
            variant="none"
            size="sm"
            onClick={() => onLangChange("en")}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              !isArabic
                ? "bg-[#0F6D66] text-white"
                : "text-ink hover:bg-slate-100"
            }`}
          >
            EN
          </Button>

          <Button
            variant="none"
            size="sm"
            onClick={() => onLangChange("ar")}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              isArabic
                ? "bg-[#0F6D66] text-white"
                : "text-ink hover:bg-slate-100"
            }`}
          >
            عربي
          </Button>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink shadow-2xs">
          <span>{t.dateLabel}</span>
        </div>
      </div>
    </header>
  );
}
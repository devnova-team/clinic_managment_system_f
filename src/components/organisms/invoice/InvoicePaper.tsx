'use client';

import React, { useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { INITIAL_INVOICES } from '@/features/invoice/services/invoice.service';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import InvoiceHeader from './InvoiceHeader';
import InvoiceCards from './InvoiceCards';
import InvoiceTable from './InvoiceTable';

type Locale = 'en' | 'ar';

const invoiceDictionary: Record<
  Locale,
  {
    dir: 'ltr' | 'rtl';
    card: {
      clinicName: string;
      clinicSystem: string;
      invoiceLabel: string;
      visitTypes: Record<string, string>;
      statusLabels: Record<string, string>;
      billedTo: string;
      doctor: string;
      issued: string;
      visit: string;
    };
  }
> = {
  en: {
    dir: 'ltr',
    card: {
      clinicName: 'My Clinic',
      clinicSystem: 'Clinic Management System',
      invoiceLabel: 'INVOICE',
      visitTypes: {
        'Booked appointment': 'Booked appointment',
        'Emergency walk-in': 'Emergency walk-in',
      },
      statusLabels: {
        Paid: 'Paid',
        'Refund due': 'Refund due',
        Refunded: 'Refunded',
      },
      billedTo: 'BILLED TO',
      doctor: 'DOCTOR',
      issued: 'ISSUED',
      visit: 'VISIT',
    },
  },
  ar: {
    dir: 'rtl',
    card: {
      clinicName: 'عيادتي',
      clinicSystem: 'نظام إدارة العيادات',
      invoiceLabel: 'رقم الفاتورة',
      visitTypes: {
        'Booked appointment': 'موعد محجوز',
        'Emergency walk-in': 'حالة طوارئ',
      },
      statusLabels: {
        Paid: 'مدفوعة',
        'Refund due': 'مستحق الاسترداد',
        Refunded: 'تم الاسترداد',
      },
      billedTo: 'بيانات المريض',
      doctor: 'الطبيب المعالج',
      issued: 'تاريخ الإصدار',
      visit: 'موعد الكشف',
    },
  },
};

export default function InvoicePaper() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { lang } = useLocale();

  const currentLang: Locale = lang === 'ar' ? 'ar' : 'en';
  const dictionary = invoiceDictionary[currentLang];
  const t = dictionary.card;

  const rawId = params?.id ?? params?.invoiceId ?? searchParams.get('id');
  const invoiceId = Array.isArray(rawId) ? rawId[0] : rawId;

  const invoice = useMemo(() => {
    if (invoiceId) {
      const found = INITIAL_INVOICES.find((item) => item.id === invoiceId);
      if (found) return found;
    }
    return INITIAL_INVOICES[0];
  }, [invoiceId]);

  return (
    <div
      dir={dictionary.dir}
      className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6"
    >
      {/* 1. Header */}
      <InvoiceHeader />

      {/* 2. Main Layout: Invoice Sheet + Side Cards */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left: Printable Invoice Paper */}
        <section className="rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)] sm:p-9 print:border-none print:shadow-none">
          {/* Clinic Brand & Invoice Number */}
          <div className="flex flex-col justify-between gap-4 border-b-2 border-[#0B2A2E] pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0B2A2E] text-[#3FDCC4]">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v12M6 12h12"
                  />
                </svg>
              </div>

              <div>
                <h2 className="text-lg font-extrabold leading-tight text-[#0B2A2E]">
                  {t.clinicName}
                </h2>
                <p className="mt-0.5 text-xs text-[#4B6467]">
                  {t.clinicSystem}
                </p>
              </div>
            </div>

            <div className="sm:text-end">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#4B6467] [dir=rtl]:tracking-normal">
                {t.invoiceLabel}
              </p>
              <p className="mt-0.5 text-xl font-extrabold tracking-tight tabular-nums text-[#0B2A2E] sm:text-2xl">
                {invoice.invoiceNumber}
              </p>
            </div>
          </div>

          {/* Visit Type & Payment Status */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3ECF9] px-3 py-1 text-xs font-bold text-[#1D4E8F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1D4E8F]" />
              {t.visitTypes[invoice.visitType] ?? invoice.visitType}
            </span>

            {invoice.status === 'Paid' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D7068]">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {t.statusLabels.Paid}
              </span>
            ) : invoice.status === 'Refund due' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F9E1E0] px-3 py-1 text-xs font-bold text-[#8F1F1B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#A8241F]" />
                {t.statusLabels['Refund due']}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4EADF] px-3 py-1 text-xs font-bold text-[#2F4A25]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2F4A25]" />
                {t.statusLabels.Refunded}
              </span>
            )}
          </div>

          {/* Patient, Doctor, Issued & Visit Details */}
          <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B6467] [dir=rtl]:tracking-normal">
                {t.billedTo}
              </p>
              <p className="mt-1 text-[15px] font-bold text-[#0B2A2E]">
                {invoice.patientName}
              </p>
              <p className="mt-0.5 text-xs tabular-nums text-[#4B6467]">
                {invoice.nationalId}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B6467] [dir=rtl]:tracking-normal">
                {t.doctor}
              </p>
              <p className="mt-1 text-[15px] font-bold text-[#0B2A2E]">
                {invoice.doctor}
              </p>
              <p className="mt-0.5 text-xs text-[#4B6467]">
                {invoice.specialty}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B6467] [dir=rtl]:tracking-normal">
                {t.issued}
              </p>
              <p className="mt-1 text-[15px] font-bold tabular-nums text-[#0B2A2E]">
                {invoice.issuedDate}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B6467] [dir=rtl]:tracking-normal">
                {t.visit}
              </p>
              <p className="mt-1 text-[15px] font-bold tabular-nums text-[#0B2A2E]">
                {invoice.visitDate} &middot; {invoice.time}
              </p>
            </div>
          </div>

          {/* 3. Invoice Items Table */}
          <InvoiceTable
            doctor={invoice.doctor}
            specialty={invoice.specialty}
            amount={invoice.amount}
            lang={currentLang}
          />
        </section>

        {/* Right: What Happens Next Card */}
        <InvoiceCards lang={currentLang} />
      </div>
    </div>
  );
}
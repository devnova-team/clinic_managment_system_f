'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { ApiError } from '@/services/api';
import {
  getInvoiceById,
  type BillingInvoiceDetail,
} from '@/features/billing/services/billing.service';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import InvoiceHeader from './InvoiceHeader';
import InvoiceCards from './InvoiceCards';
import InvoiceTable from './InvoiceTable';

type Locale = 'en' | 'ar';

interface ErrorState {
  message: string | null;
  status: number | null;
}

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
      notFoundTitle: string;
      notFoundHint: string;
      backToBilling: string;
      loadError: string;
      retry: string;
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
        Draft: 'Draft',
        Paid: 'Paid',
        'Refund due': 'Refund due',
        Refunded: 'Refunded',
      },
      billedTo: 'BILLED TO',
      doctor: 'DOCTOR',
      issued: 'ISSUED',
      visit: 'VISIT',
      notFoundTitle: 'Invoice not found',
      notFoundHint:
        'We could not find an invoice matching this ID. Return to Billing to select an existing invoice.',
      backToBilling: 'Back to Billing',
      loadError: 'Failed to load invoice details.',
      retry: 'Retry',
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
        Draft: 'مسودة',
        Paid: 'مدفوعة',
        'Refund due': 'مستحق الاسترداد',
        Refunded: 'تم الاسترداد',
      },
      billedTo: 'بيانات المريض',
      doctor: 'الطبيب المعالج',
      issued: 'تاريخ الإصدار',
      visit: 'موعد الكشف',
      notFoundTitle: 'لم يتم العثور على الفاتورة',
      notFoundHint:
        'لا توجد فاتورة مطابقة لهذا الرقم. يمكنك الرجوع إلى صفحة الفواتير لاختيار فاتورة مسجّلة.',
      backToBilling: 'الرجوع إلى الفواتير',
      loadError: 'تعذّر تحميل بيانات الفاتورة.',
      retry: 'إعادة المحاولة',
    },
  },
};

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  );
}

function isRetryableStatus(status: number | null): boolean {
  if (status === null || status === 0) return true;
  return status === 408 || status === 429 || status >= 500;
}

function toErrorState(error: unknown): ErrorState {
  if (error instanceof ApiError) {
    return {
      message: error.message?.trim() ? error.message : null,
      status: error.status,
    };
  }
  if (error instanceof Error && error.message.trim()) {
    return { message: error.message, status: null };
  }
  return { message: null, status: null };
}

export default function InvoicePaper() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { lang } = useLocale();

  const currentLang: Locale = lang === 'ar' ? 'ar' : 'en';
  const dictionary = invoiceDictionary[currentLang];
  const t = dictionary.card;

  const rawId = params?.id ?? params?.invoiceId ?? searchParams.get('id');
  const invoiceId = (Array.isArray(rawId) ? rawId[0] : rawId)?.trim() ?? '';

  const [invoice, setInvoice] = useState<BillingInvoiceDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(invoiceId));
  const [errorState, setErrorState] = useState<ErrorState | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadInvoice = useCallback(async () => {
    abortRef.current?.abort();

    if (!invoiceId) {
      setInvoice(null);
      setErrorState(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setErrorState(null);

    try {
      const found = await getInvoiceById(invoiceId, controller.signal);
      if (controller.signal.aborted) return;
      setInvoice(found);
    } catch (error) {
      if (controller.signal.aborted || isAbortError(error)) return;
      setInvoice(null);
      setErrorState(toErrorState(error));
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [invoiceId]);

  useEffect(() => {
    void loadInvoice();

    return () => {
      abortRef.current?.abort();
    };
  }, [loadInvoice]);

  const errorMessage = errorState ? (errorState.message ?? t.loadError) : null;
  const visitSummary = invoice
    ? invoice.visitDate
      ? `${invoice.visitDate} · ${invoice.time}`
      : invoice.time
    : '—';

  return (
    <div
      dir={dictionary.dir}
      className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6"
    >
      {/* 1. Header */}
      <InvoiceHeader />

      {isLoading ? (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
          <section className="space-y-5 rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)] sm:p-9">
            <div className="h-14 w-full animate-pulse rounded-xl bg-slate-100" />
            <div className="h-6 w-48 animate-pulse rounded-full bg-slate-100" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-12 w-full animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
            <div className="h-32 w-full animate-pulse rounded-xl bg-slate-100" />
          </section>
          <div className="h-64 w-full animate-pulse rounded-[24px] border border-[#DDE6E4] bg-white p-6" />
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700"
        >
          <span dir="auto">{errorMessage}</span>
          <div className="flex items-center gap-2">
            {isRetryableStatus(errorState?.status ?? null) && (
              <button
                type="button"
                onClick={() => void loadInvoice()}
                className="shrink-0 cursor-pointer rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                {t.retry}
              </button>
            )}
            <Link
              href="/billing"
              className="shrink-0 rounded-xl border border-[#DDE6E4] bg-white px-4 py-2 text-xs font-bold text-[#0B2A2E] hover:bg-[#EAF5F3]"
            >
              {t.backToBilling}
            </Link>
          </div>
        </div>
      ) : !invoice ? (
        <section className="rounded-[24px] border border-[#DDE6E4] bg-white p-8 text-center shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)]">
          <h2 className="text-lg font-extrabold text-[#0B2A2E]">
            {t.notFoundTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#4B6467]">
            {t.notFoundHint}
          </p>
          <Link
            href="/billing"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#0D7068] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0A5A53]"
          >
            {t.backToBilling}
          </Link>
        </section>
      ) : (
        /* 2. Main Layout: Invoice Sheet + Side Cards */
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
                    {invoice.clinicName ?? t.clinicName}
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
              {invoice.visitType && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3ECF9] px-3 py-1 text-xs font-bold text-[#1D4E8F]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1D4E8F]" />
                  {t.visitTypes[invoice.visitType] ?? invoice.visitType}
                </span>
              )}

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
              ) : invoice.status === 'Draft' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2F3] px-3 py-1 text-xs font-bold text-[#4B6467]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6B8285]" />
                  {t.statusLabels.Draft}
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
                  {invoice.nationalId ?? '—'}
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
                  {invoice.specialty ?? '—'}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B6467] [dir=rtl]:tracking-normal">
                  {t.issued}
                </p>
                <p className="mt-1 text-[15px] font-bold tabular-nums text-[#0B2A2E]">
                  {invoice.issuedDate ?? '—'}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B6467] [dir=rtl]:tracking-normal">
                  {t.visit}
                </p>
                <p className="mt-1 text-[15px] font-bold tabular-nums text-[#0B2A2E]">
                  {visitSummary}
                </p>
              </div>
            </div>

            {/* 3. Invoice Items Table */}
            <InvoiceTable
              doctor={invoice.doctor}
              specialty={invoice.specialty ?? '—'}
              amount={invoice.amount}
              lang={currentLang}
            />
          </section>

          {/* Right: What Happens Next Card */}
          <InvoiceCards lang={currentLang} />
        </div>
      )}
    </div>
  );
}
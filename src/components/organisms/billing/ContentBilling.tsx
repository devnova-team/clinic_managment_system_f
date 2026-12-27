'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import BillingHeader from './BillingHeader';
import BillingCards from './BillingCards';
import BillingTable, { type BillingInvoice } from './BillingTable';
import { billingDictionary, type Locale } from './billing.i18n';
import { ApiError } from '@/services/api';
import {
  getInvoices,
  refundInvoice,
} from '@/features/billing/services/billing.service';

type EmergencyContext = {
  patientId: string | null;
  doctorId: string | null;
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export default function ContentBilling() {
  const router = useRouter();
  const [lang, setLang] = useState<Locale>('en');
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [refundingId, setRefundingId] = useState<string | null>(null);
  const [emergencyContext, setEmergencyContext] =
    useState<EmergencyContext | null>(null);

  const t = billingDictionary[lang] ?? billingDictionary.en;
  const isArabic = lang === 'ar';

  useEffect(() => {
    document.documentElement.dir = t.dir;
    document.documentElement.lang = lang;
  }, [lang, t.dir]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('type') === 'emergency') {
      setEmergencyContext({
        patientId: params.get('patientId'),
        doctorId: params.get('doctorId'),
      });
    } else {
      setEmergencyContext(null);
    }
  }, []);

  const loadInvoices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await getInvoices();
      setInvoices(list);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          isArabic ? 'تعذّر تحميل الفواتير.' : 'Failed to load invoices.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [isArabic]);

  useEffect(() => {
    void loadInvoices();
  }, [loadInvoices]);

  const stats = useMemo(() => {
    const collectedAmount = invoices
      .filter((inv) => inv.status === 'Paid')
      .reduce((sum, inv) => sum + inv.amount, 0);

    const refundsPending = invoices.filter(
      (inv) => inv.status === 'Refund due'
    ).length;

    return {
      collectedAmount,
      totalInvoices: invoices.length,
      refundsPending,
    };
  }, [invoices]);

  const handleViewInvoice = (invoice: BillingInvoice) => {
    router.push(`/reception/invoices/${encodeURIComponent(invoice.id)}`);
  };

  const handleRefundInvoice = async (targetInvoice: BillingInvoice) => {
    if (refundingId) return;
    setActionError(null);
    setRefundingId(targetInvoice.id);

    try {
      const result = await refundInvoice(targetInvoice.id);
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === targetInvoice.id
            ? { ...inv, status: result.status }
            : inv
        )
      );
    } catch (err) {
      setActionError(
        getErrorMessage(
          err,
          isArabic
            ? 'تعذّر تنفيذ الاسترجاع لهذه الفاتورة.'
            : 'Failed to refund this invoice.'
        )
      );
    } finally {
      setRefundingId(null);
    }
  };

  return (
    <div
      dir={t.dir}
      className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6"
    >
      <BillingHeader lang={lang} onLangChange={setLang} t={t.header} />

      {emergencyContext && (
        <div
          role="status"
          className="rounded-[18px] border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm font-medium text-amber-900"
        >
          {isArabic
            ? 'تم التحويل من حالة طوارئ مباشرة. بمجرد تأكيد مسار إنشاء فاتورة الطوارئ في الباك إند سيتم إصدارها تلقائيًا من هنا.'
            : 'Opened from an emergency walk-in. Once the backend emergency-invoice endpoint is confirmed, it can be issued directly here.'}
        </div>
      )}

      <BillingCards
        collectedAmount={stats.collectedAmount}
        totalInvoices={stats.totalInvoices}
        refundsPending={stats.refundsPending}
        lang={lang}
        t={t.cards}
      />

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-[16px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <span dir="auto">{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            {isArabic ? 'إغلاق' : 'Dismiss'}
          </button>
        </div>
      )}

      {refundingId && (
        <div className="rounded-[14px] border border-[#DDE6E4] bg-[#EAF5F3] px-4 py-2.5 text-xs font-semibold text-[#0B4D46]">
          {isArabic ? 'جارٍ تنفيذ الاسترجاع...' : 'Processing refund...'}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3 rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)]">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-12 w-full animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-[20px] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700"
        >
          <span dir="auto">{error}</span>
          <button
            type="button"
            onClick={() => void loadInvoices()}
            className="shrink-0 rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            {isArabic ? 'إعادة المحاولة' : 'Retry'}
          </button>
        </div>
      ) : (
        <BillingTable
          invoices={invoices}
          onViewInvoice={handleViewInvoice}
          onRefundInvoice={(inv) => {
            void handleRefundInvoice(inv);
          }}
          lang={lang}
          t={t.table}
        />
      )}
    </div>
  );
}
'use client';

import React from 'react';
import type {
  BillingInvoiceItem,
  BillingInvoiceStatus,
} from '@/features/billing/services/billing.service';
import { billingDictionary, type Locale } from './billing.i18n';

export type InvoiceStatus = BillingInvoiceStatus;
export type BillingInvoice = BillingInvoiceItem;

export interface BillingTableProps {
  invoices: BillingInvoice[];
  onViewInvoice: (invoice: BillingInvoice) => void;
  onRefundInvoice: (invoice: BillingInvoice) => void;
  refundingId?: string | null;
  lang?: Locale;
  t?: typeof billingDictionary.en.table;
}

export default function BillingTable({
  invoices,
  onViewInvoice,
  onRefundInvoice,
  refundingId = null,
  lang = 'en',
  t,
}: BillingTableProps) {
  const copy =
    t ?? billingDictionary[lang]?.table ?? billingDictionary.en.table;

  const renderStatusBadge = (status: InvoiceStatus) => {
    const label = copy.statusLabels[status] ?? status;

    if (status === 'Draft') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2F3] px-3 py-1 text-xs font-bold text-[#4B6467]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6B8285]" />
          {label}
        </span>
      );
    }

    if (status === 'Refund due') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F9E1E0] px-3 py-1 text-xs font-bold text-[#8F1F1B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#A8241F]" />
          {label}
        </span>
      );
    }

    if (status === 'Refunded') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4EADF] px-3 py-1 text-xs font-bold text-[#2F4A25]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2F4A25]" />
          {label}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F3EF] px-3 py-1 text-xs font-bold text-[#0B5E56]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#0B8F85]" />
        {label}
      </span>
    );
  };

  return (
    <section className="rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)]">
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#DDE6E4]">
              <th className="whitespace-nowrap px-3 py-3 text-start text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]">
                {copy.invoice}
              </th>
              <th className="whitespace-nowrap px-3 py-3 text-start text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]">
                {copy.patientName}
              </th>
              <th className="whitespace-nowrap px-3 py-3 text-start text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]">
                {copy.doctor}
              </th>
              <th className="whitespace-nowrap px-3 py-3 text-start text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]">
                {copy.time}
              </th>
              <th className="whitespace-nowrap px-3 py-3 text-start text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]">
                {copy.amount}
              </th>
              <th className="whitespace-nowrap px-3 py-3 text-start text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]">
                {copy.status}
              </th>
              <th className="px-3 py-3 text-end" aria-label="Actions" />
            </tr>
          </thead>

          <tbody className="divide-y divide-[#DDE6E4]">
            {invoices.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-10 text-center text-sm font-medium text-[#4B6467]"
                >
                  {lang === 'ar'
                    ? 'لا توجد فواتير حاليًا.'
                    : 'No invoices found.'}
                </td>
              </tr>
            ) : (
              invoices.map((inv) => {
                const isRefundDue = inv.status === 'Refund due';

                return (
                  <tr
                    key={inv.id}
                    className="transition-colors hover:bg-[#EAF5F3]/50"
                  >
                    <td className="whitespace-nowrap px-3 py-3.5 align-middle text-sm font-bold tabular-nums text-[#0B2A2E]">
                      {inv.invoiceNumber}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 align-middle">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${inv.avatarTone}`}
                        >
                          {inv.patientInitials}
                        </span>
                        <span className="text-sm font-semibold text-[#0B2A2E]">
                          {inv.patientName}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 align-middle text-sm text-[#0B2A2E]">
                      {inv.doctor}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 align-middle text-sm tabular-nums text-[#4B6467]">
                      {inv.time}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 align-middle text-sm font-medium tabular-nums text-[#0B2A2E]">
                      {inv.amount} {copy.currency}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 align-middle">
                      {renderStatusBadge(inv.status)}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 text-end align-middle">
                      {isRefundDue ? (
                        <button
                          type="button"
                          disabled={Boolean(refundingId)}
                          onClick={() => onRefundInvoice(inv)}
                          className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#A8241F] px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-[#8E1B16] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {copy.actions.refundPatient}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onViewInvoice(inv)}
                          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#DDE6E4] bg-white px-4 py-1.5 text-[13px] font-bold text-[#0B2A2E] transition-colors hover:border-[#0D7068] hover:bg-[#EAF5F3]"
                        >
                          {copy.actions.view}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
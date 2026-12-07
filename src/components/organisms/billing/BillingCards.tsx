import React from 'react';
import {
  billingDictionary,
  type Locale,
} from '@/lib/i18n/en';

type BillingCardTranslations = {
  collected: string;
  currency: string;
  invoices: string;
  refundsPending: string;
};

export interface BillingCardsProps {
  collectedAmount: number;
  totalInvoices: number;
  refundsPending: number;
  lang?: Locale;
  t?: BillingCardTranslations;
}

export default function BillingCards({
  collectedAmount,
  totalInvoices,
  refundsPending,
  lang = 'en',
  t,
}: BillingCardsProps) {
  const copy =
    t ??
    (billingDictionary as Partial<Record<Locale, typeof billingDictionary.en>>)[lang]
      ?.cards ??
    billingDictionary.en.cards;

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Card 1: Collected */}
      <div className="rounded-[24px] bg-[#0B2A2E] p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.35)]">
        <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#8FB1AD] [dir=rtl]:tracking-normal">
          {copy.collected}
        </p>
        <p className="mt-2.5 text-3xl font-extrabold tracking-tight tabular-nums text-white">
          {collectedAmount.toLocaleString('en-US')} {copy.currency}
        </p>
      </div>

      {/* Card 2: Invoices */}
      <div className="rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.18)]">
        <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#4B6467] [dir=rtl]:tracking-normal">
          {copy.invoices}
        </p>
        <p className="mt-2.5 text-3xl font-extrabold tracking-tight tabular-nums text-[#0B2A2E]">
          {totalInvoices}
        </p>
      </div>

      {/* Card 3: Refunds Pending */}
      <div className="rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.18)]">
        <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#4B6467] [dir=rtl]:tracking-normal">
          {copy.refundsPending}
        </p>
        <p className="mt-2.5 text-3xl font-extrabold tracking-tight tabular-nums text-[#0B2A2E]">
          {refundsPending}
        </p>
      </div>
    </section>
  );
}
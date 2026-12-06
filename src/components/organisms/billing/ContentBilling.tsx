'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import BillingHeader from './BillingHeader';
import BillingCards from './BillingCards';
import BillingTable, { type BillingInvoice } from './BillingTable';
import { billingDictionary, type Locale } from './billing.i18n';


const INITIAL_INVOICES: BillingInvoice[] = [
  {
    id: '8',
    invoiceNumber: 'INV-271026-008',
    patientInitials: 'DF',
    patientName: 'Dina Farouk',
    avatarTone: 'bg-[#D3F1EC] text-[#0B4D46]',
    doctor: 'Dr. Amr Hassan',
    time: '12:30',
    amount: 300,
    status: 'Paid',
  },
  {
    id: '7',
    invoiceNumber: 'INV-271026-007',
    patientInitials: 'TS',
    patientName: 'Tarek Samy',
    avatarTone: 'bg-[#FDE3B4] text-[#6B4200]',
    doctor: 'Dr. Amr Hassan',
    time: '12:00',
    amount: 300,
    status: 'Paid',
  },
  {
    id: '6',
    invoiceNumber: 'INV-271026-006',
    patientInitials: 'HM',
    patientName: 'Hana Mostafa',
    avatarTone: 'bg-[#BFEEE6] text-[#0B4D46]',
    doctor: 'Dr. Layla Samir',
    time: '11:30',
    amount: 250,
    status: 'Refund due',
  },
  {
    id: '5',
    invoiceNumber: 'INV-271026-005',
    patientInitials: 'OK',
    patientName: 'Omar Khaled',
    avatarTone: 'bg-[#D3F1EC] text-[#0B4D46]',
    doctor: 'Dr. Amr Hassan',
    time: '11:00',
    amount: 300,
    status: 'Paid',
  },
  {
    id: '4',
    invoiceNumber: 'INV-271026-004',
    patientInitials: 'SI',
    patientName: 'Salma Ibrahim',
    avatarTone: 'bg-[#DCEBD2] text-[#2F4A25]',
    doctor: 'Dr. Layla Samir',
    time: '10:30',
    amount: 250,
    status: 'Paid',
  },
  {
    id: '3',
    invoiceNumber: 'INV-271026-003',
    patientInitials: 'NA',
    patientName: 'Nour Ali',
    avatarTone: 'bg-[#E0DCF8] text-[#33307A]',
    doctor: 'Dr. Amr Hassan',
    time: '10:00',
    amount: 300,
    status: 'Paid',
  },
  {
    id: '2',
    invoiceNumber: 'INV-271026-002',
    patientInitials: 'YA',
    patientName: 'Youssef Adel',
    avatarTone: 'bg-[#F8D9D7] text-[#7D211D]',
    doctor: 'Dr. Layla Samir',
    time: '09:30',
    amount: 250,
    status: 'Paid',
  },
  {
    id: '1',
    invoiceNumber: 'INV-271026-001',
    patientInitials: 'MH',
    patientName: 'Mariam Hassan',
    avatarTone: 'bg-[#FDE3B4] text-[#6B4200]',
    doctor: 'Dr. Amr Hassan',
    time: '09:00',
    amount: 300,
    status: 'Paid',
  },
];

export default function ContentBilling() {
  const router = useRouter();
  const [lang, setLang] = useState<Locale>('en');
  const [invoices, setInvoices] = useState<BillingInvoice[]>(INITIAL_INVOICES);

  const t = billingDictionary[lang] ?? billingDictionary.en;

  useEffect(() => {
    document.documentElement.dir = t.dir;
    document.documentElement.lang = lang;
  }, [lang, t.dir]);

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
    router.push(`/reception/invoices/${invoice.id}`);
  };

  const handleRefundInvoice = (targetInvoice: BillingInvoice) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === targetInvoice.id ? { ...inv, status: 'Refunded' } : inv
      )
    );
  };

  return (
    <div
      dir={t.dir}
      className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6"
    >
      <BillingHeader lang={lang} onLangChange={setLang} t={t.header} />

      <BillingCards
        collectedAmount={stats.collectedAmount}
        totalInvoices={stats.totalInvoices}
        refundsPending={stats.refundsPending}
        lang={lang}
        t={t.cards}
      />

      <BillingTable
        invoices={invoices}
        onViewInvoice={handleViewInvoice}
        onRefundInvoice={handleRefundInvoice}
        lang={lang}
        t={t.table}
      />
    </div>
  );
}
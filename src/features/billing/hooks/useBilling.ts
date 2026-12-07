'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { billingService } from '../services/billing.service';
import type { Invoice } from '@/features/invoice/types/invoice.types';

export function useBilling() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    billingService.getDailyInvoices().then((data) => {
      if (isMounted) {
        setInvoices(data);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(
    () => billingService.calculateStats(invoices),
    [invoices]
  );

  const refundInvoice = useCallback(async (invoiceId: string) => {
    const updated = await billingService.processRefund(invoiceId);
    setInvoices(updated);
  }, []);

  return {
    invoices,
    stats,
    loading,
    refundInvoice,
  };
}
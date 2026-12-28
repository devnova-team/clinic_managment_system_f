'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError } from '@/services/api';
import {
  getInvoices,
  refundInvoice as refundInvoiceRequest,
  type BillingInvoiceItem,
} from '../services/billing.service';

export function useBilling() {
  const [invoices, setInvoices] = useState<BillingInvoiceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getInvoices();
      setInvoices(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : 'Failed to load invoices.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    getInvoices()
      .then((data) => {
        if (!isMounted) return;
        setInvoices(data);
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err instanceof ApiError
            ? err.message
            : err instanceof Error
            ? err.message
            : 'Failed to load invoices.'
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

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

  const refundInvoice = useCallback(async (invoiceId: string) => {
    setError(null);
    try {
      const result = await refundInvoiceRequest(invoiceId);
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoiceId ? { ...inv, status: result.status } : inv
        )
      );
      return result;
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : 'Failed to refund invoice.';
      setError(message);
      throw err;
    }
  }, []);

  return {
    invoices,
    stats,
    loading,
    error,
    refundInvoice,
    reload: loadInvoices,
  };
}
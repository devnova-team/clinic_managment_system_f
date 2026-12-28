'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError } from '@/services/api';
import {
  getInvoices,
  refundInvoice as refundInvoiceRequest,
  type BillingInvoiceItem,
} from '../services/billing.service';

interface ErrorDetails {
  message: string | null;
  status: number | null;
}

export interface UseBillingOptions {
  isArabic?: boolean;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  );
}

function toErrorDetails(error: unknown): ErrorDetails {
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

export function useBilling(options?: UseBillingOptions) {
  const isArabic = options?.isArabic ?? false;

  const [invoices, setInvoices] = useState<BillingInvoiceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<ErrorDetails | null>(null);
  const [actionErrorState, setActionErrorState] = useState<ErrorDetails | null>(
    null
  );
  const [refundingId, setRefundingId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const refundingRef = useRef(false);

  const loadInvoices = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setLoadError(null);
    try {
      const data = await getInvoices(controller.signal);
      if (controller.signal.aborted) return;
      setInvoices(data);
    } catch (err) {
      if (controller.signal.aborted || isAbortError(err)) return;
      setLoadError(toErrorDetails(err));
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;

    getInvoices(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setInvoices(data);
        setLoadError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted || isAbortError(err)) return;
        setLoadError(toErrorDetails(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  const stats = useMemo(() => {
    const rawCollected = invoices
      .filter((inv) => inv.status === 'Paid')
      .reduce((sum, inv) => sum + inv.amount, 0);

    const refundsPending = invoices.filter(
      (inv) => inv.status === 'Refund due'
    ).length;

    return {
      collectedAmount: Math.round(rawCollected * 100) / 100,
      totalInvoices: invoices.length,
      refundsPending,
    };
  }, [invoices]);

  const refundInvoice = useCallback(async (invoiceId: string) => {
    if (refundingRef.current) return null;
    refundingRef.current = true;
    setRefundingId(invoiceId);
    setActionErrorState(null);

    try {
      const result = await refundInvoiceRequest(invoiceId);
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoiceId ? { ...inv, status: result.status } : inv
        )
      );
      return result;
    } catch (err) {
      setActionErrorState(toErrorDetails(err));
      throw err;
    } finally {
      refundingRef.current = false;
      setRefundingId(null);
    }
  }, []);

  const clearActionError = useCallback(() => {
    setActionErrorState(null);
  }, []);

  const error = loadError
    ? (loadError.message ??
      (isArabic ? 'تعذّر تحميل الفواتير.' : 'Failed to load invoices.'))
    : null;

  const actionError = actionErrorState
    ? (actionErrorState.message ??
      (isArabic
        ? 'تعذّر تنفيذ الاسترجاع لهذه الفاتورة.'
        : 'Failed to refund this invoice.'))
    : null;

  return {
    invoices,
    stats,
    loading,
    error,
    errorStatus: loadError?.status ?? null,
    actionError,
    refundingId,
    clearActionError,
    refundInvoice,
    reload: loadInvoices,
  };
}
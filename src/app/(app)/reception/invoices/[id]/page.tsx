import { Suspense } from 'react';
import InvoicePaper from '@/components/organisms/invoice/InvoicePaper';

export default function InvoicePage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading...</div>}>
      <InvoicePaper />
    </Suspense>
  );
}
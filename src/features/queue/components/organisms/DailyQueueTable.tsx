"use client";

import QueueTitleBar from "../molecules/QueueTitleBar";
import { QueueRow } from "./QueueRow";

import { useT } from "@/lib/i18n/useT";
import { Appointment, StatusType } from "@/features/owner/types/owner.types";

export interface DailyQueueTableProps {
  appointments: Appointment[];
  isLoading?: boolean;
  actionLoadingId?: string | null;
  onStatusChange?: (id: string, status: StatusType) => void;
  onStartConsultation?: (id: string) => void;
  onGoToBilling?: (id: string) => void;
}

export default function DailyQueueTable({
  appointments,
  isLoading = false,
  actionLoadingId,
  onStatusChange,
  onStartConsultation,
  onGoToBilling,
}: DailyQueueTableProps) {
  const t = useT();

  if (isLoading) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-gray-200 bg-white text-start shadow-sm">
      {/* Header */}
      <QueueTitleBar count={appointments.length} />

      {/* Table Headers */}
      <div className="grid grid-cols-[70px_200px_150px_140px_120px_1fr] items-center gap-4 border-b border-gray-100 bg-white px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500">
        <div>{t("col_time")}</div>
        <div>{t("col_patient")}</div>
        <div>{t("col_doctor")}</div>
        <div>{t("col_status")}</div>
        <div>{t("col_progress")}</div>
        <div className="text-end">{t("col_actions")}</div>
      </div>

      {/* Table Rows */}
      <div className="flex flex-col divide-y divide-gray-100 bg-white">
        {appointments.map((apt) => (
          <QueueRow
            key={apt.id}
            data={apt}
            isLoading={actionLoadingId === apt.id}
            onStatusChange={(newStatus) => onStatusChange?.(apt.id, newStatus)}
            onStartConsultation={() => onStartConsultation?.(apt.id)}
            onGoToBilling={() => onGoToBilling?.(apt.id)}
          />
        ))}
      </div>
    </div>
  );
}

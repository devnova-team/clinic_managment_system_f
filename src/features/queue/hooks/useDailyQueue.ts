"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  adaptAppointmentResourceToUi,
  mapUiStatusToBackend,
} from "../utils/queueAdapter";
import { queueService } from "../services/queue.service";
import {
  Appointment,
  StatItem,
  StatusType,
} from "@/features/owner/types/owner.types";

export function useDailyQueue() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  //FUNCTION TO FETCH APPOINTMENTS FROM BACKEND AND ADAPT THEM TO UI FORMAT
  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // const todayString = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
      const rawData = await queueService.getDailyAppointments();
      const adapted = rawData.map(adaptAppointmentResourceToUi);
      setAppointments(adapted);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load queue";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // COMPUTE STATISTICS IN CARDS FOR APPOINTMENTS
  const queueStats = useMemo<StatItem[]>(() => {
    const counts = {
      Scheduled: 0,
      "Checked-In": 0,
      "In Consultation": 0,
      Completed: 0,
      Cancelled: 0,
    };

    appointments.forEach((apt) => {
      if (counts[apt.status] !== undefined) {
        counts[apt.status]++;
      }
    });

    return [
      {
        label: "Scheduled",
        value: counts["Scheduled"],
        descriptionKey: "stat_desc_scheduled",
      },
      {
        label: "Checked-In",
        value: counts["Checked-In"],
        descriptionKey: "stat_desc_checked",
      },
      {
        label: "In Consultation",
        value: counts["In Consultation"],
        descriptionKey: "stat_desc_consult",
      },
      {
        label: "Completed",
        value: counts["Completed"],
        descriptionKey: "stat_desc_completed",
      },
      {
        label: "Cancelled",
        value: counts["Cancelled"],
        descriptionKey: "stat_desc_cancelled",
      },
    ];
  }, [appointments]);

  // HANDLER FOR UPDATING APPOINTMENT STATUS (Check-in / Cancel / Scheduled)
  const handleStatusChange = async (
    appointmentId: string,
    newStatus: StatusType,
  ) => {
    const previousAppointments = [...appointments];

    // Optimistic Update:
    setAppointments((prev) =>
      prev.map((apt) => {
        if (apt.id !== appointmentId) return apt;
        return {
          ...apt,
          status: newStatus,
          action:
            newStatus === "Checked-In"
              ? "Check-in"
              : newStatus === "Cancelled"
                ? "Cancel"
                : "Scheduled",
        };
      }),
    );

    setActionLoadingId(appointmentId);

    try {
      const backendStatus = mapUiStatusToBackend(newStatus);
      await queueService.updateStatus(appointmentId, backendStatus);
    } catch (err) {
      //if the update fails, revert to previous state and show an alertSS
      setAppointments(previousAppointments);
      alert(
        err instanceof Error
          ? err.message
          : "Failed to update appointment status",
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // HANDLER FOR STARTING CONSULTATION (GREEN BUTTON)
  const handleStartConsultation = async (appointmentId: string) => {
    setActionLoadingId(appointmentId);
    try {
      const { id: consultationId } =
        await queueService.startConsultation(appointmentId);
      router.push(`/consultations/${consultationId}`);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Failed to start consultation",
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // HANDLER FOR GOING TO BILLING PAGE (REFUND)
  const handleGoToBilling = (appointmentId: string) => {
    router.push(
      `/invoices?appointmentId=${encodeURIComponent(appointmentId)}&action=refund`,
    );
  };

  return {
    appointments,
    queueStats,
    isLoading,
    error,
    actionLoadingId,
    refetch: fetchAppointments,
    handleStatusChange,
    handleStartConsultation,
    handleGoToBilling,
  };
}

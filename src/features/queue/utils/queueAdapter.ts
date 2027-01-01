import { Appointment, StatusType } from "@/features/owner/types/owner.types";
import { AppointmentResource, BackendAppointmentStatus } from "../types/queue.api";

/**
    CHANGE STATUS FROM BACKEND FORMAT TO FRONTEND FORMAT
*/
export function mapBackendStatusToUi(status: BackendAppointmentStatus): StatusType {
  switch (status) {
    case "pending":
      return "Scheduled";
    case "checked_in":
      return "Checked-In";
    case "in_consultation":
      return "In Consultation";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return "Scheduled";
  }
}

/**
CHANGE STATUS FROM FRONTEND FORMAT TO BACKEND FORMAT
*/
export function mapUiStatusToBackend(status: StatusType): BackendAppointmentStatus {
  switch (status) {
    case "Scheduled":
      return "pending";
    case "Checked-In":
      return "checked_in";
    case "In Consultation":
      return "in_consultation";
    case "Completed":
      return "completed";
    case "Cancelled":
      return "cancelled";
  }
}

/**
EXTRACT FIRST TWO LETTERS FROM  FULL NAME TO CREATE INITIALS
*/
function getInitials(name: string): string {
  if (!name) return "PT";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/**
 COUNT STEPS AND GET COLOR BASED ON STATUS
*/
function getProgressMeta(status: StatusType): { steps: number; color: string } {
  switch (status) {
    case "Completed":
      return { steps: 4, color: "#2D6A4F" }; //  GREEN
    case "In Consultation":
      return { steps: 3, color: "#059669" }; // 
    case "Checked-In":
      return { steps: 2, color: "#B45309" }; // ORANGE
    case "Scheduled":
      return { steps: 1, color: "#1D4ED8" }; // BLUE
    case "Cancelled":
      return { steps: 4, color: "#FCA5A5" }; // LIGHT RED
  }
}

/**
    FUNCTION TO ADAPT APPOINTMENT RESOURCE FROM BACKEND TO UI FORMAT
*/
export function adaptAppointmentResourceToUi(resource: AppointmentResource): Appointment {
  const patientName = resource.patient?.name || resource.patient_name || "Unknown Patient";
  const doctorName = resource.doctor?.name || resource.doctor_name || "Doctor";
  const uiStatus = mapBackendStatusToUi(resource.status);
  const { steps, color: progressColor } = getProgressMeta(uiStatus);

  return {
    id: resource.id,
    time: resource.appointment_time ? resource.appointment_time.slice(0, 5) : "--:--",
    initials: getInitials(patientName),
    name: patientName,
    color: "#E2E8F0",
    doctor: doctorName,
    status: uiStatus,
    steps,
    progressColor,
    action:
      uiStatus === "Checked-In"
        ? "Check-in"
        : uiStatus === "Cancelled"
        ? "Cancel"
        : "Scheduled",
  };
}
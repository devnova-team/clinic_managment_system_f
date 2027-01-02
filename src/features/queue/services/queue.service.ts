import { apiRequest, resolveEndpoint } from "@/services/api";
import { AppointmentResource, BackendAppointmentStatus, PaginatedAppointmentsResponse, UpdateAppointmentPayload } from "../types/queue.api";



export const queueService = {
  /**
    GET ALL APPOINTMENTS FROM BACKEND , QUEUE LIST FOR 
  */
  async getDailyAppointments(): Promise<AppointmentResource[]> {
    const url = resolveEndpoint(undefined, '/appointments');
    
    const response = await apiRequest<PaginatedAppointmentsResponse>(url, {
      method: "GET",
    });
    
    return response.data;
  },

  /**
   * UPDATE STATUS (Scheduled -> Checked-In -> Cancelled)
   */
  async updateStatus(
    appointmentId: string,
    status: BackendAppointmentStatus
  ): Promise<AppointmentResource> {
    const url = resolveEndpoint(undefined, `/appointments/${appointmentId}`);
    const payload: UpdateAppointmentPayload = { status };

    return apiRequest<AppointmentResource>(url, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  /**
   * START DIAGONISAGING AND CREATE NEW CONSULATION 
   */
  async startConsultation(appointmentId: string): Promise<{ id: string }> {
    const url = resolveEndpoint(undefined, "/consultations");

    return apiRequest<{ id: string }>(url, {
      method: "POST",
      body: JSON.stringify({ appointment_id: appointmentId }),
    });
  },
};
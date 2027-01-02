export type BackendAppointmentStatus =
  | "pending"
  | "checked_in"
  | "in_consultation"
  | "completed"
  | "cancelled";

export interface AppointmentPatient {
  id: string;
  name: string;
  phone?: string;
  gender?: "male" | "female";
}

export interface AppointmentDoctor {
  id: string;
  name: string;
  specialty?: string;
}

export interface AppointmentResource {
  id: string;
  patient_id: string;
  user_id?: string;
  doctor_id?: string;
  appointment_date: string;
  appointment_time: string;
  status: BackendAppointmentStatus;
  consultation_fee?: number;
  patient?: AppointmentPatient;
  doctor?: AppointmentDoctor;
  patient_name?: string;
  doctor_name?: string;
}

export interface PaginatedAppointmentsResponse {
  data: AppointmentResource[];
  meta?: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

export interface UpdateAppointmentPayload {
  status?: BackendAppointmentStatus;
  appointment_date?: string;
  appointment_time?: string;
  consultation_fee?: number;
}
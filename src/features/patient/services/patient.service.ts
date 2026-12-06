
import type { Patient } from "../types/patient.types";
import { mockPatients } from "../mocks/patient.mock";

type NewPatientData = Omit<Patient, "id" | "createdAt">;

export const patientService = {
  findByNationalId(nationalId: string): Patient | undefined {
    return mockPatients.find(
      (patient) => patient.nationalId === nationalId
    );
  },

  createPatient(data: NewPatientData): Patient {
    const existingPatient = this.findByNationalId(data.nationalId);

    if (existingPatient) {
      throw new Error("هذا المريض مسجل بالفعل");
    }

    const newPatient: Patient = {
      ...data,
      id: `P${String(mockPatients.length + 1).padStart(3, "0")}`,
      createdAt: new Date().toISOString(),
    };

    mockPatients.push(newPatient);

    return newPatient;
  },
};

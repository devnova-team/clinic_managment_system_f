import type { Patient } from "../../patient/types/patient.types";
import { mockPatients } from "../../patient/mocks/patient.mock";

export const patientService = {
  findByNationalId(nationalId: string): Patient | undefined {
    return mockPatients.find((patient) => patient.nationalId === nationalId);
  },
};


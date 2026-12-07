
import { useState } from "react";
import type { Patient } from "@/features/patient/types/patient.types";
import { patientService } from "@/features/patient/services/patient.service";

export function useReception() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState("");

  const searchPatient = (nationalId: string) => {
    setIsSearching(true);
    setError("");
    setSelectedPatient(null);

    const result = patientService.findByNationalId(nationalId);

    if (result) {
      setPatient(result);
    } else {
      setPatient(null);
      setError("لم يتم العثور على المريض");
    }

    setIsSearching(false);
  };

  const selectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
  };

  const clearPatient = () => {
    setPatient(null);
    setSelectedPatient(null);
    setError("");
  };

  return {
    patient,
    selectedPatient,
    isSearching,
    error,
    searchPatient,
    selectPatient,
    clearPatient,
  };
}

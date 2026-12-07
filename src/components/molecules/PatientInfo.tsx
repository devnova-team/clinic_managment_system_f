
import type { Patient } from "@/features/patient/types/patient.types";
import Card from "@/components/atoms/Card";
import Button from "@/components/atoms/Button";

interface PatientInfoProps {
  patient: Patient;
  onSelect: (patient: Patient) => void;
}

export default function PatientInfo({
  patient,
  onSelect,
}: PatientInfoProps) {
  return (
    <Card>
      <div className="space-y-3">
        <h2 className="text-lg font-bold">
          Patient Information
        </h2>

        <p>
          <strong>Name:</strong> {patient.fullName}
        </p>

        <p>
          <strong>National ID:</strong> {patient.nationalId}
        </p>

        <p>
          <strong>Phone:</strong> {patient.phone}
        </p>

        <p>
          <strong>Age:</strong> {patient.age}
        </p>

        <p>
          <strong>Gender:</strong> {patient.gender}
        </p>

        <Button onClick={() => onSelect(patient)}>
          Select Patient
        </Button>
      </div>
    </Card>
  );
}

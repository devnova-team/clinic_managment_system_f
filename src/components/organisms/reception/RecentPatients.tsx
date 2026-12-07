
"use client";

import type { Patient } from "@/features/patient/types/patient.types";
import { mockPatients } from "@/features/patient/mocks/patient.mock";
import Card from "@/components/atoms/Card";
import Button from "@/components/atoms/Button";
import DataTable, { type Column } from "@/components/molecules/DataTable";

interface RecentPatientsProps {
  selectedPatient: Patient | null;
  onSelect: (patient: Patient) => void;
}

export default function RecentSearchPatient({
  selectedPatient,
  onSelect,
}: RecentPatientsProps) {
  const columns: Column<Patient>[] = [
    {
      key: "name",
      header: "Patient Name",
      cell: (patient) => (
        <span className="font-semibold">
          {patient.fullName}
        </span>
      ),
    },
    {
      key: "nationalId",
      header: "National ID",
      cell: (patient) => patient.nationalId,
    },
    {
      key: "lastVisit",
      header: "Last Visit",
      cell: () => "—",
    },
    {
      key: "action",
      header: "Select",
      cell: (patient) => (
        <Button
          size="sm"
          variant={
            selectedPatient?.id === patient.id
              ? "primary"
              : "outline1"
          }
          onClick={() => onSelect(patient)}
        >
          {selectedPatient?.id === patient.id
            ? "Selected"
            : "Select"}
        </Button>
      ),
    },
  ];

  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-lg font-bold uppercase text-muted">
          Recent Patients
        </h2>
      </div>

      <DataTable
        columns={columns}
        rows={mockPatients}
        getRowKey={(patient) => patient.id}
      />
    </Card>
  );
}

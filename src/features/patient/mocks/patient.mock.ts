import type { Patient } from "../types/patient.types";

export const mockPatients: Patient[] = [
  {
    id: "P001",
    fullName: "Ahmed Ali",
    nationalId: "29001011234567",
    phone: "01012345678",
    age: 35,
    gender: "male",
    address: "Giza",
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "P002",
    fullName: "Mona Mohamed",
    nationalId: "29505021234567",
    phone: "01112345678",
    age: 31,
    gender: "female",
    createdAt: "2026-12-02T11:30:00.000Z",
  },
  {
    id: "P003",
    fullName: "Sara Hassan",
    nationalId: "30008031234567",
    phone: "01212345678",
    age: 26,
    gender: "female",
    address: "Cairo",
    createdAt: "2026-12-03T09:15:00.000Z",
  },
];
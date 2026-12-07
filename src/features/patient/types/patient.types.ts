export interface Patient {
  id: string;
  fullName: string;
  nationalId: string;
  phone: string;
  age: number;
  gender: "male" | "female";
  address?: string;
  createdAt: string;
}
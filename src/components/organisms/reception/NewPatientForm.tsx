
"use client";

import { useState } from "react";
import type { Patient } from "@/features/patient/types/patient.types";
import { patientService } from "@/features/patient/services/patient.service";

type NewPatientFormProps = {
  onPatientCreated: (patient: Patient) => void;
  onCancel?: () => void;
};

export default function NewPatientForm({
  onPatientCreated,
  onCancel,
}: NewPatientFormProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    nationalId: "",
    phone: "",
    age: "",
    gender: "male" as "male" | "female",
    address: "",
  });

  const [error, setError] = useState("");

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (
      !formData.fullName.trim() ||
      !formData.nationalId.trim() ||
      !formData.phone.trim() ||
      !formData.age
    ) {
      setError("من فضلك أكمل الحقول المطلوبة");
      return;
    }

    if (!/^\d{14}$/.test(formData.nationalId)) {
      setError("الرقم القومي يجب أن يتكون من 14 رقمًا");
      return;
    }

    try {
      const patient = patientService.createPatient({
        fullName: formData.fullName.trim(),
        nationalId: formData.nationalId.trim(),
        phone: formData.phone.trim(),
        age: Number(formData.age),
        gender: formData.gender,
        address: formData.address.trim() || undefined,
      });

      onPatientCreated(patient);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "حدث خطأ أثناء التسجيل"
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="fullName">Full Name</label>
        <input
          id="fullName"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          required
          className="w-full rounded-lg border p-3"
          placeholder="Enter patient name"
        />
      </div>

      <div>
        <label htmlFor="nationalId">National ID</label>
        <input
          id="nationalId"
          name="nationalId"
          value={formData.nationalId}
          onChange={handleChange}
          maxLength={14}
          required
          className="w-full rounded-lg border p-3"
          placeholder="14 digits"
        />
      </div>

      <div>
        <label htmlFor="phone">Phone</label>
        <input
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          required
          className="w-full rounded-lg border p-3"
          placeholder="Phone number"
        />
      </div>

      <div>
        <label htmlFor="age">Age</label>
        <input
          id="age"
          name="age"
          type="number"
          min="1"
          max="120"
          value={formData.age}
          onChange={handleChange}
          required
          className="w-full rounded-lg border p-3"
        />
      </div>

      <div>
        <label htmlFor="gender">Gender</label>
        <select
          id="gender"
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          className="w-full rounded-lg border p-3"
        >
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
      </div>

      <div>
        <label htmlFor="address">Address (Optional)</label>
        <input
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          className="w-full rounded-lg border p-3"
          placeholder="Enter address"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          className="rounded-lg bg-sky-500 px-5 py-3 text-white"
        >
          Register Patient
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border px-5 py-3"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

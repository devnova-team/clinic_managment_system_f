'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import ReceptionHeader from './ReceptionHeader';
import { createInvoiceFromBooking } from '@/features/invoice/services/invoice.service';

interface Patient {
  id: string;
  initials: string;
  name: string;
  nationalId: string;
  lastVisit: string | null;
  avatarTone: string;
}

interface Doctor {
  id: number;
  initials: string;
  name: string;
  specialty: string;
  fee: number;
  avatarBg: string;
}

interface DateOption {
  day: string;
  date: string;
  fullLabel: string;
}

const INITIAL_PATIENTS: Patient[] = [
  {
    id: '1',
    initials: 'MH',
    name: 'Mariam Hassan',
    nationalId: '29803150101234',
    lastVisit: '02 Sep 2026',
    avatarTone: 'bg-[#FDE3B4] text-[#6B4200]',
  },
  {
    id: '2',
    initials: 'OK',
    name: 'Omar Khaled',
    nationalId: '29512200102345',
    lastVisit: '18 Jul 2026',
    avatarTone: 'bg-[#D3F1EC] text-[#0B4D46]',
  },
  {
    id: '3',
    initials: 'NA',
    name: 'Nour Ali',
    nationalId: '30001010103456',
    lastVisit: null,
    avatarTone: 'bg-[#E0DCF8] text-[#33307A]',
  },
  {
    id: '4',
    initials: 'YA',
    name: 'Youssef Adel',
    nationalId: '29707120104567',
    lastVisit: '11 Aug 2026',
    avatarTone: 'bg-[#F8D9D7] text-[#7D211D]',
  },
  {
    id: '5',
    initials: 'SI',
    name: 'Salma Ibrahim',
    nationalId: '30204250105678',
    lastVisit: '27 Sep 2026',
    avatarTone: 'bg-[#DCEBD2] text-[#2F4A25]',
  },
  {
    id: '6',
    initials: 'HM',
    name: 'Hana Mostafa',
    nationalId: '29909090106789',
    lastVisit: '05 Oct 2026',
    avatarTone: 'bg-[#BFEEE6] text-[#0B4D46]',
  },
  {
    id: '7',
    initials: 'TS',
    name: 'Tarek Samy',
    nationalId: '29406060107890',
    lastVisit: '21 Sep 2026',
    avatarTone: 'bg-[#FDE3B4] text-[#6B4200]',
  },
  {
    id: '8',
    initials: 'DF',
    name: 'Dina Farouk',
    nationalId: '30105050108901',
    lastVisit: '14 Oct 2026',
    avatarTone: 'bg-[#D3F1EC] text-[#0B4D46]',
  },
];

const DOCTORS: Doctor[] = [
  {
    id: 1,
    initials: 'AH',
    name: 'Dr. Amr Hassan',
    specialty: 'General Medicine',
    fee: 300,
    avatarBg: 'bg-teal-100 text-teal-800',
  },
  {
    id: 2,
    initials: 'SN',
    name: 'Dr. Sara Nabil',
    specialty: 'Dermatology',
    fee: 350,
    avatarBg: 'bg-indigo-100 text-indigo-700',
  },
  {
    id: 3,
    initials: 'KF',
    name: 'Dr. Khaled Fawzy',
    specialty: 'Orthopedics',
    fee: 400,
    avatarBg: 'bg-rose-100 text-rose-700',
  },
  {
    id: 4,
    initials: 'MA',
    name: 'Dr. Mona Adel',
    specialty: 'Gynecology',
    fee: 350,
    avatarBg: 'bg-lime-100 text-lime-800',
  },
];

const DATES: DateOption[] = [
  { day: 'Tue', date: '27', fullLabel: '27 Oct' },
  { day: 'Wed', date: '28', fullLabel: '28 Oct' },
  { day: 'Thu', date: '29', fullLabel: '29 Oct' },
  { day: 'Fri', date: '30', fullLabel: '30 Oct' },
  { day: 'Sat', date: '31', fullLabel: '31 Oct' },
  { day: 'Sun', date: '1', fullLabel: '1 Nov' },
  { day: 'Mon', date: '2', fullLabel: '2 Nov' },
];

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
];

export default function ReceptionPageContent() {
  const router = useRouter();

  // Patients & Search state
  const [patients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [searchId, setSearchId] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('3');

  // Appointment state
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor>(DOCTORS[0]);
  const [selectedDate, setSelectedDate] = useState<DateOption>(DATES[0]);
  const [selectedTime, setSelectedTime] = useState<string>('10:30');
  const [consultationFee, setConsultationFee] = useState<number>(DOCTORS[0].fee);

  // Search validation
  const length = searchId.length;
  const isTooShort = length > 0 && length < 14;
  const isTooLong = length > 14;
  const isExact14 = length === 14;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    setSearchId(digitsOnly);

    if (digitsOnly.length === 14) {
      const match = patients.find((p) => p.nationalId === digitsOnly);
      if (match) {
        setSelectedPatientId(match.id);
      }
    }
  };

  const filteredPatients = useMemo(() => {
    if (!isExact14) return patients;
    return patients.filter((p) => p.nationalId === searchId);
  }, [patients, searchId, isExact14]);

  const activePatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) ?? patients[0],
    [patients, selectedPatientId]
  );

  const handleSelectDoctor = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setConsultationFee(doctor.fee);
  };

  const handleBookAppointment = () => {
    if (!activePatient || !selectedDoctor) return;

    const createdInvoice = createInvoiceFromBooking({
      patientName: activePatient.name,
      nationalId: activePatient.nationalId,
      doctor: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      visitDate: `${selectedDate.fullLabel} 2026`,
      time: selectedTime,
      amount: Number(consultationFee) || selectedDoctor.fee,
      visitType: 'Booked appointment',
    });

    router.push(`/reception/invoices/${createdInvoice.id}`);
  };

  const handleEmergencyWalkIn = () => {
    if (!activePatient || !selectedDoctor) return;

    const createdInvoice = createInvoiceFromBooking({
      patientName: activePatient.name,
      nationalId: activePatient.nationalId,
      doctor: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      visitDate: `${selectedDate.fullLabel} 2026`,
      time: selectedTime,
      amount: Number(consultationFee) || selectedDoctor.fee,
      visitType: 'Emergency walk-in',
    });

    router.push(`/reception/invoices/${createdInvoice.id}`);
  };

  const getInputBorderStyle = () => {
    if (isTooLong) {
      return 'border-[#A8241F] focus-within:border-[#A8241F] focus-within:ring-2 focus-within:ring-[#A8241F]/15';
    }
    if (isTooShort) {
      return 'border-[#E29A1B] focus-within:border-[#E29A1B] focus-within:ring-2 focus-within:ring-[#E29A1B]/15';
    }
    if (isExact14) {
      return 'border-[#0D7068] focus-within:border-[#0D7068] focus-within:ring-2 focus-within:ring-[#0D7068]/15';
    }
    return 'border-[#DDE6E4] focus-within:border-[#0D7068] focus-within:ring-2 focus-within:ring-[#0D7068]/15';
  };

  return (
    <div className="mx-auto w-full max-w-[1240px] space-y-6 p-4 sm:p-6">
      {/* 1. Header */}
      <ReceptionHeader />

      {/* 2. Main Two-Column Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_410px]">
        {/* Left Column: Search + Patients Table */}
        <div className="space-y-6">
          {/* Search Card */}
          <section className="rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)]">
            <label
              htmlFor="national-id-search"
              className="mb-3 block text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]"
            >
              SEARCH PATIENT BY NATIONAL ID
            </label>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                className={`flex flex-1 items-center gap-2.5 rounded-[14px] border bg-white px-3.5 py-3 transition-all ${getInputBorderStyle()}`}
              >
                <svg
                  className="h-4 w-4 shrink-0 text-[#4B6467]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>

                <input
                  id="national-id-search"
                  type="text"
                  inputMode="numeric"
                  value={searchId}
                  onChange={handleSearchChange}
                  placeholder="Enter the 14-digit National ID"
                  className="w-full bg-transparent text-sm font-medium tabular-nums text-[#0B2A2E] placeholder:font-normal placeholder:text-[#4B6467]/75 focus:outline-none"
                />

                {length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearchId('')}
                    aria-label="Clear search"
                    className="rounded-full p-0.5 text-[#4B6467] hover:bg-[#EAF5F3] hover:text-[#0B2A2E] cursor-pointer"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => alert(`Register new patient (${searchId || 'New'})`)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[14px] bg-[#0D7068] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0A5A53] active:scale-[0.99] cursor-pointer"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 5v14M5 12h14"
                  />
                </svg>
                <span>New Patient</span>
              </button>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5 text-[13px]">
              <div>
                {isTooShort ? (
                  <span className="font-medium text-[#9A6200]">
                    National ID must be 14 digits ({14 - length} digits remaining).
                  </span>
                ) : isTooLong ? (
                  <span className="font-medium text-[#A8241F]">
                    National ID cannot exceed 14 digits ({length - 14} extra digits).
                  </span>
                ) : isExact14 ? (
                  <span className="font-medium text-[#0D7068]">
                    Valid 14-digit National ID.
                  </span>
                ) : (
                  <span className="text-[#4B6467]">
                    Reception searches by National ID only.
                  </span>
                )}
              </div>

              <span
                className={`shrink-0 tabular-nums ${
                  isTooLong
                    ? 'font-bold text-[#A8241F]'
                    : isTooShort
                    ? 'font-semibold text-[#9A6200]'
                    : isExact14
                    ? 'font-bold text-[#0D7068]'
                    : 'text-[#4B6467]'
                }`}
              >
                {length} / 14
              </span>
            </div>
          </section>

          {/* Recent Patients Table Card */}
          <section className="rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)]">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0B2A2E]">
                {isExact14 ? 'SEARCH RESULT' : 'RECENT PATIENTS'}
              </h2>
              <span className="text-[13px] font-medium text-[#4B6467]">
                {filteredPatients.length}{' '}
                {filteredPatients.length === 1 ? 'patient' : 'patients'}
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[#DDE6E4]">
                    <th className="whitespace-nowrap px-3 py-3 text-left text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]">
                      PATIENT NAME
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-left text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]">
                      NATIONAL ID
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 text-left text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]">
                      LAST VISIT
                    </th>
                    <th className="px-3 py-3 text-right" aria-label="Action" />
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#DDE6E4]">
                  {filteredPatients.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-3 py-10 text-center text-sm text-[#4B6467]"
                      >
                        No patient found with this 14-digit National ID. Click{' '}
                        <strong className="text-[#0B2A2E]">+ New Patient</strong>{' '}
                        to register.
                      </td>
                    </tr>
                  ) : (
                    filteredPatients.map((patient) => {
                      const isSelected = selectedPatientId === patient.id;
                      return (
                        <tr
                          key={patient.id}
                          className="transition-colors hover:bg-[#EAF5F3]/50"
                        >
                          <td className="whitespace-nowrap px-3 py-3.5 align-middle">
                            <div className="flex items-center gap-3">
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${patient.avatarTone}`}
                              >
                                {patient.initials}
                              </span>
                              <span className="text-sm font-semibold text-[#0B2A2E]">
                                {patient.name}
                              </span>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-3 py-3.5 align-middle text-sm font-medium tabular-nums text-[#0B2A2E]">
                            {patient.nationalId}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3.5 align-middle text-sm text-[#4B6467]">
                            {patient.lastVisit || '—'}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3.5 text-right align-middle">
                            <button
                              type="button"
                              onClick={() => setSelectedPatientId(patient.id)}
                              className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-[13px] font-bold transition-all cursor-pointer ${
                                isSelected
                                  ? 'border border-[#0D7068] bg-[#0D7068] text-white'
                                  : 'border border-[#DDE6E4] bg-white text-[#0B2A2E] hover:border-[#0D7068] hover:bg-[#EAF5F3]'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'Select'}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center gap-2.5 rounded-[14px] bg-[#FDF0D5] px-4 py-3 text-[13px] font-medium text-[#6B4200]">
              <svg
                className="h-4 w-4 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span>
                Search before registering to avoid duplicate patient records.
              </span>
            </div>
          </section>
        </div>

        {/* Right Column: Appointment Card */}
        <aside className="w-full rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)]">
          <h2 className="mb-5 text-[19px] font-bold text-[#0B2A2E]">
            Appointment
          </h2>

          {/* PATIENT */}
          <div className="mb-5">
            <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              PATIENT
            </label>
            <div className="flex items-center gap-2.5 rounded-xl bg-[#EAF5F3] px-3.5 py-2.5 text-[#0B2A2E]">
              <svg
                className="h-4 w-4 shrink-0 text-[#0D7068]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="text-sm font-semibold">{activePatient?.name}</span>
            </div>
          </div>

          {/* DOCTOR */}
          <div className="mb-5">
            <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              DOCTOR
            </label>
            <div className="max-h-[210px] space-y-2 overflow-y-auto pr-1">
              {DOCTORS.map((doctor) => {
                const isSelected = selectedDoctor.id === doctor.id;
                return (
                  <div
                    key={doctor.id}
                    onClick={() => handleSelectDoctor(doctor)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition-all ${
                      isSelected
                        ? 'border-[#0D7068] bg-[#F4FAF8]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                          isSelected
                            ? 'border-[#0D7068] bg-[#0D7068]'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>

                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${doctor.avatarBg}`}
                      >
                        {doctor.initials}
                      </div>

                      <div>
                        <p className="text-sm font-semibold leading-tight text-slate-800">
                          {doctor.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {doctor.specialty}
                        </p>
                      </div>
                    </div>

                    <span className="text-sm font-semibold text-slate-800">
                      {doctor.fee} EGP
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Tick the doctor for this visit
            </p>
          </div>

          {/* DATE */}
          <div className="mb-5">
            <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              DATE
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {DATES.map((item) => {
                const isSelected = selectedDate.date === item.date;
                return (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => setSelectedDate(item)}
                    className={`flex flex-col items-center justify-center rounded-xl border px-1 py-2.5 text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#0D7068] bg-[#0D7068] text-white shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`text-[11px] ${
                        isSelected ? 'text-teal-100' : 'text-slate-500'
                      }`}
                    >
                      {item.day}
                    </span>
                    <span className="mt-0.5 text-sm font-bold">{item.date}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TIME */}
          <div className="mb-5">
            <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              TIME
            </label>
            <div className="grid grid-cols-4 gap-2">
              {TIME_SLOTS.map((time) => {
                const isSelected = selectedTime === time;
                return (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    className={`rounded-xl border py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#0D7068] bg-[#0D7068] text-white shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Reception sets the time for each booking.
            </p>
          </div>

          {/* CONSULTATION FEE */}
          <div className="mb-5">
            <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              CONSULTATION FEE
            </label>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 transition-colors focus-within:border-[#0D7068]">
              <input
                type="number"
                value={consultationFee}
                onChange={(e) => setConsultationFee(Number(e.target.value))}
                className="w-full bg-transparent text-base font-semibold text-slate-800 focus:outline-none"
              />
              <span className="ml-2 text-xs font-semibold text-slate-500">
                EGP
              </span>
            </div>
          </div>

          {/* SUMMARY BAR */}
          <div className="mb-3 rounded-xl bg-[#0B2A2E] px-4 py-3 text-center">
            <p className="text-xs font-medium tracking-wide text-white">
              {activePatient?.name} &middot; {selectedDoctor.name} &middot;{' '}
              {selectedDate.fullLabel} &middot; {selectedTime} &middot;{' '}
              {consultationFee || 0} EGP
            </p>
          </div>

          {/* PRIMARY ACTION */}
          <div className="mb-4">
            <button
              type="button"
              onClick={handleBookAppointment}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D7068] px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-[#0A5A53] active:scale-[0.99] cursor-pointer"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Book &amp; open invoice</span>
            </button>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Book opens the invoice page. Print it and hand it to the patient.
            </p>
          </div>

          <hr className="my-4 border-slate-100" />

          {/* EMERGENCY ACTION */}
          <div>
            <button
              type="button"
              onClick={handleEmergencyWalkIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A8241F] px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-[#8E1B16] active:scale-[0.99] cursor-pointer"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span>Emergency &middot; Walk-in now</span>
            </button>
            <p className="mt-2 text-xs text-slate-500">
              Emergency cases skip booking and go straight to billing.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
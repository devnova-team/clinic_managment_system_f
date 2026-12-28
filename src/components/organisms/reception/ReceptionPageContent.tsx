'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import ReceptionHeader from './ReceptionHeader';
import { Modal } from '../../../components/organisms/Modal';
import { ApiError } from '@/services/api';
import {
  createAppointment,
  createPatient,
  getDoctors,
  getRecentPatients,
  searchPatientsByNationalId,
  type DoctorOption,
  type PatientRecord,
} from '../../../features/reception/services/reception.service';

interface DateOption {
  day: string;
  date: string;
  fullLabel: string;
  iso: string; // YYYY-MM-DD
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function buildUpcomingDates(count = 7): DateOption[] {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  return Array.from({ length: count }, (_, idx) => {
    const current = new Date(start);
    current.setDate(start.getDate() + idx);

    const year = current.getFullYear();
    const monthNum = String(current.getMonth() + 1).padStart(2, '0');
    const dayNum = String(current.getDate()).padStart(2, '0');

    return {
      day: WEEKDAYS[current.getDay()],
      date: String(current.getDate()),
      fullLabel: `${current.getDate()} ${MONTHS[current.getMonth()]}`,
      iso: `${year}-${monthNum}-${dayNum}`,
    };
  });
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function getErrorStatus(error: unknown): number | null {
  return error instanceof ApiError ? error.status : null;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  );
}

function isRetryableStatus(status: number | null): boolean {
  if (status === null || status === 0) return true;
  return status === 408 || status === 429 || status >= 500;
}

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
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);
  const [patientsError, setPatientsError] = useState<string | null>(null);
  const [patientsErrorStatus, setPatientsErrorStatus] = useState<number | null>(null);

  const [searchId, setSearchId] = useState('');
  const [searchResults, setSearchResults] = useState<PatientRecord[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // New Patient Modal state
  const [isNewPatientOpen, setIsNewPatientOpen] = useState(false);
  const [isCreatingPatient, setIsCreatingPatient] = useState(false);
  const [newPatientError, setNewPatientError] = useState<string | null>(null);
  const [newPatientForm, setNewPatientForm] = useState({
    fullName: '',
    nationalId: '',
    phone: '',
    age: '',
    gender: 'male' as 'male' | 'female',
    address: '',
  });

  // Doctors state
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState<string | null>(null);
  const [doctorsErrorStatus, setDoctorsErrorStatus] = useState<number | null>(null);

  // Appointment state
  const [dates, setDates] = useState<DateOption[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorOption | null>(null);
  const [selectedDate, setSelectedDate] = useState<DateOption | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('10:30');
  const [consultationFee, setConsultationFee] = useState<number>(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Refs for cancellation & stable doctor selection
  const patientsAbortRef = useRef<AbortController | null>(null);
  const doctorsAbortRef = useRef<AbortController | null>(null);
  const selectedDoctorIdRef = useRef<string | null>(null);

  // Dynamic dates (built client-side to prevent SSR hydration mismatch)
  useEffect(() => {
    const upcoming = buildUpcomingDates(7);
    setDates(upcoming);
    setSelectedDate(upcoming[0] ?? null);
  }, []);

  const loadPatients = useCallback(async () => {
    patientsAbortRef.current?.abort();
    const controller = new AbortController();
    patientsAbortRef.current = controller;

    setIsLoadingPatients(true);
    setPatientsError(null);
    setPatientsErrorStatus(null);
    try {
      const list = await getRecentPatients(controller.signal);
      if (controller.signal.aborted) return;
      setPatients(list);
      setSelectedPatientId((prev) => prev ?? list[0]?.id ?? null);
    } catch (error) {
      if (controller.signal.aborted || isAbortError(error)) return;
      setPatientsErrorStatus(getErrorStatus(error));
      setPatientsError(getErrorMessage(error, 'Failed to load recent patients.'));
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingPatients(false);
      }
    }
  }, []);

  const loadDoctors = useCallback(async () => {
    doctorsAbortRef.current?.abort();
    const controller = new AbortController();
    doctorsAbortRef.current = controller;

    setIsLoadingDoctors(true);
    setDoctorsError(null);
    setDoctorsErrorStatus(null);
    try {
      const list = await getDoctors(controller.signal);
      if (controller.signal.aborted) return;
      setDoctors(list);
      if (list.length > 0) {
        const existing = selectedDoctorIdRef.current
          ? list.find((d) => d.id === selectedDoctorIdRef.current)
          : undefined;
        const next = existing ?? list[0];
        selectedDoctorIdRef.current = next.id;
        setSelectedDoctor(next);
        setConsultationFee(next.fee);
      } else {
        selectedDoctorIdRef.current = null;
        setSelectedDoctor(null);
        setConsultationFee(0);
      }
    } catch (error) {
      if (controller.signal.aborted || isAbortError(error)) return;
      setDoctorsErrorStatus(getErrorStatus(error));
      setDoctorsError(getErrorMessage(error, 'Failed to load doctors.'));
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingDoctors(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadPatients();
    void loadDoctors();

    return () => {
      patientsAbortRef.current?.abort();
      doctorsAbortRef.current?.abort();
    };
  }, [loadPatients, loadDoctors]);

  // Search validation
  const length = searchId.length;
  const isTooShort = length > 0 && length < 14;
  const isTooLong = length > 14;
  const isExact14 = length === 14;

  // Query backend only when exactly 14 digits are entered (debounced & abortable)
  useEffect(() => {
    if (!isExact14) {
      setSearchResults(null);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    let active = true;
    setIsSearching(true);
    setSearchError(null);

    const timer = window.setTimeout(() => {
      searchPatientsByNationalId(searchId, controller.signal)
        .then((results) => {
          if (!active) return;
          setSearchResults(results);
          if (results.length === 1) {
            setSelectedPatientId(results[0].id);
          }
        })
        .catch((error) => {
          if (!active || isAbortError(error)) return;
          setSearchResults([]);
          setSearchError(getErrorMessage(error, 'Failed to search patients.'));
        })
        .finally(() => {
          if (active) setIsSearching(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchId, isExact14]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    setSearchId(digitsOnly);
  };

  const displayedPatients = useMemo(() => {
    if (isExact14) return searchResults ?? [];
    return patients;
  }, [isExact14, searchResults, patients]);

  const activePatient = useMemo(() => {
    const pool = [...(searchResults ?? []), ...patients];
    if (!selectedPatientId) return null;
    return pool.find((p) => p.id === selectedPatientId) ?? null;
  }, [patients, searchResults, selectedPatientId]);

  const openNewPatientModal = () => {
    setNewPatientError(null);
    setNewPatientForm({
      fullName: '',
      nationalId: searchId.slice(0, 14),
      phone: '',
      age: '',
      gender: 'male',
      address: '',
    });
    setIsNewPatientOpen(true);
  };

  const handleNewPatientField = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;
    setNewPatientForm((current) => ({
      ...current,
      [name]: name === 'nationalId' ? value.replace(/\D/g, '').slice(0, 14) : value,
    }));
    setNewPatientError(null);
  };

  const handleCreatePatient = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isCreatingPatient) return;
    setNewPatientError(null);

    const trimmedName = newPatientForm.fullName.trim();
    const trimmedNationalId = newPatientForm.nationalId.trim();
    const trimmedPhone = newPatientForm.phone.trim();
    const parsedAge = Number(newPatientForm.age);

    if (!trimmedName || !trimmedNationalId || !trimmedPhone || !newPatientForm.age) {
      setNewPatientError('Please complete all required fields.');
      return;
    }

    if (!/^\d{14}$/.test(trimmedNationalId)) {
      setNewPatientError('National ID must be exactly 14 digits.');
      return;
    }

    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setNewPatientError('Please enter a valid age between 1 and 120.');
      return;
    }

    setIsCreatingPatient(true);
    try {
      const created = await createPatient({
        name: trimmedName,
        nationalId: trimmedNationalId,
        phone: trimmedPhone,
        age: parsedAge,
        gender: newPatientForm.gender,
        address: newPatientForm.address.trim() || undefined,
      });

      setPatients((prev) => [created, ...prev.filter((p) => p.id !== created.id)]);
      setSelectedPatientId(created.id);
      setSearchId('');
      setSearchResults(null);
      setIsNewPatientOpen(false);
    } catch (error) {
      setNewPatientError(getErrorMessage(error, 'Failed to register patient.'));
    } finally {
      setIsCreatingPatient(false);
    }
  };

  const handleSelectDoctor = (doctor: DoctorOption) => {
    selectedDoctorIdRef.current = doctor.id;
    setSelectedDoctor(doctor);
    setConsultationFee(doctor.fee);
    setBookingError(null);
  };

  const handleBookAppointment = async () => {
    if (isSubmitting) return;
    setBookingError(null);

    if (!activePatient) {
      setBookingError('Please select a patient first.');
      return;
    }
    if (!selectedDoctor) {
      setBookingError('Please select a doctor.');
      return;
    }
    if (!selectedDate) {
      setBookingError('Please select a date.');
      return;
    }
    if (!Number.isFinite(consultationFee) || consultationFee < 0) {
      setBookingError('Please enter a valid consultation fee.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createAppointment({
        patientId: activePatient.id,
        doctorId: selectedDoctor.id,
        date: selectedDate.iso,
        time: selectedTime,
        fee: consultationFee,
      });

      const targetId = result.invoiceId ?? result.id;
      if (targetId) {
        router.push(`/reception/invoices/${encodeURIComponent(targetId)}`);
        return;
      }

      setBookingError(
        'Appointment saved, but the server did not return an invoice or appointment ID.'
      );
    } catch (error) {
      setBookingError(getErrorMessage(error, 'Unable to book appointment.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmergencyWalkIn = () => {
    const params = new URLSearchParams({ type: 'emergency' });
    if (activePatient?.id) params.set('patientId', activePatient.id);
    if (selectedDoctor?.id) params.set('doctorId', selectedDoctor.id);
    router.push(`/billing?${params.toString()}`);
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

  const canBook =
    !isSubmitting &&
    !isLoadingDoctors &&
    Boolean(activePatient) &&
    Boolean(selectedDoctor) &&
    Boolean(selectedDate);

  const isTableLoading = isExact14 ? isSearching : isLoadingPatients;
  const activeTableError = isExact14 ? searchError : patientsError;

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
                onClick={openNewPatientModal}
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
                    {isSearching ? 'Searching patient...' : 'Valid 14-digit National ID.'}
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
                {isTableLoading
                  ? 'Loading...'
                  : `${displayedPatients.length} ${displayedPatients.length === 1 ? 'patient' : 'patients'}`}
              </span>
            </div>

            {activeTableError && (
              <div
                role="alert"
                className="mb-4 flex items-center justify-between gap-3 rounded-[14px] border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-700"
              >
                <span dir="auto">{activeTableError}</span>
                {!isExact14 && isRetryableStatus(patientsErrorStatus) && (
                  <button
                    type="button"
                    onClick={() => void loadPatients()}
                    className="shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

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
                  {isTableLoading ? (
                    [1, 2, 3, 4].map((row) => (
                      <tr key={row}>
                        <td colSpan={4} className="px-3 py-4">
                          <div className="h-8 w-full animate-pulse rounded-lg bg-slate-100" />
                        </td>
                      </tr>
                    ))
                  ) : displayedPatients.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-3 py-10 text-center text-sm text-[#4B6467]"
                      >
                        {isExact14 ? (
                          <>
                            No patient found with this 14-digit National ID. Click{' '}
                            <strong className="text-[#0B2A2E]">+ New Patient</strong>{' '}
                            to register.
                          </>
                        ) : (
                          'No patients found yet.'
                        )}
                      </td>
                    </tr>
                  ) : (
                    displayedPatients.map((patient) => {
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
                            {patient.nationalId || '—'}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3.5 align-middle text-sm text-[#4B6467]">
                            {patient.lastVisit || '—'}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3.5 text-right align-middle">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPatientId(patient.id);
                                setBookingError(null);
                              }}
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
              <span
                className={`text-sm font-semibold ${
                  activePatient ? 'text-[#0B2A2E]' : 'text-slate-500'
                }`}
              >
                {activePatient?.name ?? 'Select a patient first'}
              </span>
            </div>
          </div>

          {/* DOCTOR */}
          <div className="mb-5">
            <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              DOCTOR
            </label>

            {isLoadingDoctors ? (
              <div className="space-y-2">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-[62px] animate-pulse rounded-xl border border-slate-200 bg-slate-50"
                  />
                ))}
              </div>
            ) : doctorsError ? (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700"
              >
                <span dir="auto" className="leading-relaxed">
                  {doctorsError}
                </span>
                {isRetryableStatus(doctorsErrorStatus) && (
                  <button
                    type="button"
                    onClick={() => void loadDoctors()}
                    className="shrink-0 rounded-lg border border-rose-300 bg-white px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    Retry
                  </button>
                )}
              </div>
            ) : doctors.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-4 text-center text-xs text-slate-500">
                No doctors available right now.
              </div>
            ) : (
              <div className="max-h-[210px] space-y-2 overflow-y-auto pr-1">
                {doctors.map((doctor) => {
                  const isSelected = selectedDoctor?.id === doctor.id;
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
            )}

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
              {dates.map((item) => {
                const isSelected = selectedDate?.iso === item.iso;
                return (
                  <button
                    key={item.iso}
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
                min={0}
                value={consultationFee}
                onChange={(e) =>
                  setConsultationFee(
                    e.target.value === '' ? 0 : Math.max(0, Number(e.target.value))
                  )
                }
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
              {activePatient?.name ?? 'No patient'} &middot;{' '}
              {selectedDoctor?.name ?? 'No doctor'} &middot;{' '}
              {selectedDate?.fullLabel ?? '—'} &middot; {selectedTime} &middot;{' '}
              {consultationFee || 0} EGP
            </p>
          </div>

          {bookingError && (
            <div
              role="alert"
              dir="auto"
              className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
              {bookingError}
            </div>
          )}

          {/* PRIMARY ACTION */}
          <div className="mb-4">
            <button
              type="button"
              onClick={() => void handleBookAppointment()}
              disabled={!canBook}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D7068] px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-[#0A5A53] active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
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
              <span>{isSubmitting ? 'Booking...' : 'Book & open invoice'}</span>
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

      {/* 3. New Patient Modal */}
      <Modal
        open={isNewPatientOpen}
        title="Register New Patient"
        onClose={() => {
          if (!isCreatingPatient) setIsNewPatientOpen(false);
        }}
      >
        <form onSubmit={(e) => void handleCreatePatient(e)} className="space-y-4">
          <div>
            <label
              htmlFor="np-fullName"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4B6467]"
            >
              Full Name
            </label>
            <input
              id="np-fullName"
              name="fullName"
              value={newPatientForm.fullName}
              onChange={handleNewPatientField}
              required
              placeholder="Enter patient name"
              className="w-full rounded-xl border border-[#DDE6E4] px-3.5 py-2.5 text-sm text-[#0B2A2E] focus:border-[#0D7068] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="np-nationalId"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4B6467]"
              >
                National ID (14 digits)
              </label>
              <input
                id="np-nationalId"
                name="nationalId"
                inputMode="numeric"
                value={newPatientForm.nationalId}
                onChange={handleNewPatientField}
                maxLength={14}
                required
                placeholder="14 digits"
                className="w-full rounded-xl border border-[#DDE6E4] px-3.5 py-2.5 text-sm tabular-nums text-[#0B2A2E] focus:border-[#0D7068] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="np-phone"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4B6467]"
              >
                Phone
              </label>
              <input
                id="np-phone"
                name="phone"
                value={newPatientForm.phone}
                onChange={handleNewPatientField}
                required
                placeholder="01xxxxxxxxx"
                className="w-full rounded-xl border border-[#DDE6E4] px-3.5 py-2.5 text-sm tabular-nums text-[#0B2A2E] focus:border-[#0D7068] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="np-age"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4B6467]"
              >
                Age
              </label>
              <input
                id="np-age"
                name="age"
                type="number"
                min={1}
                max={120}
                value={newPatientForm.age}
                onChange={handleNewPatientField}
                required
                className="w-full rounded-xl border border-[#DDE6E4] px-3.5 py-2.5 text-sm text-[#0B2A2E] focus:border-[#0D7068] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="np-gender"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4B6467]"
              >
                Gender
              </label>
              <select
                id="np-gender"
                name="gender"
                value={newPatientForm.gender}
                onChange={handleNewPatientField}
                className="w-full rounded-xl border border-[#DDE6E4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A2E] focus:border-[#0D7068] focus:outline-none"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="np-address"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4B6467]"
            >
              Address (Optional)
            </label>
            <input
              id="np-address"
              name="address"
              value={newPatientForm.address}
              onChange={handleNewPatientField}
              placeholder="Enter address"
              className="w-full rounded-xl border border-[#DDE6E4] px-3.5 py-2.5 text-sm text-[#0B2A2E] focus:border-[#0D7068] focus:outline-none"
            />
          </div>

          {newPatientError && (
            <p
              role="alert"
              dir="auto"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
              {newPatientError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsNewPatientOpen(false)}
              disabled={isCreatingPatient}
              className="rounded-xl border border-[#DDE6E4] px-4 py-2.5 text-sm font-semibold text-[#0B2A2E] hover:bg-slate-50 cursor-pointer disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreatingPatient}
              className="rounded-xl bg-[#0D7068] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A5A53] cursor-pointer disabled:opacity-60"
            >
              {isCreatingPatient ? 'Saving...' : 'Register Patient'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
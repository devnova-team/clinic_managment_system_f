
"use client";

import { useState } from "react";

import Card from "@/components/atoms/Card";

const DOCTORS = [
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

const DATES = [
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

export default function AppointmentCard() {
  const [patientName] = useState('Nour Ali');
  const [selectedDoctor, setSelectedDoctor] = useState(DOCTORS[0]);
  const [selectedDate, setSelectedDate] = useState(DATES[0]);
  const [selectedTime, setSelectedTime] = useState('10:30');
  const [consultationFee, setConsultationFee] = useState(DOCTORS[0].fee);

  const handleSelectDoctor = (doctor: (typeof DOCTORS)[number]) => {
    setSelectedDoctor(doctor);
    setConsultationFee(doctor.fee);
  };

  const handleBookAppointment = () => {
    const bookingData = {
      patient: patientName,
      doctor: selectedDoctor.name,
      date: selectedDate.fullLabel,
      time: selectedTime,
      fee: consultationFee,
    };
    console.log('Booking confirmed:', bookingData);
  };

  const handleEmergencyWalkIn = () => {
    console.log('Emergency walk-in triggered for:', patientName);
    // router.push('/billing?type=emergency');
  };

  return (

    <div dir="ltr" className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-slate-100 font-sans">
      {/* Header */}
      <h2 className="text-[19px] font-bold text-[#0D2426] mb-5">
        Appointment
      </h2>

      {/* PATIENT */}
      <div className="mb-5">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
          PATIENT
        </label>
        <div className="flex items-center gap-2.5 rounded-xl bg-[#EBF4F1] px-3.5 py-2.5 text-[#0D2426]">
          <svg
            className="w-4 h-4 text-[#0F6D66] shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-sm font-medium">{patientName}</span>
        </div>
      </div>

      {/* DOCTOR */}
      <div className="mb-5">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
          DOCTOR
        </label>

        <div className="max-h-[210px] overflow-y-auto pr-1.5 space-y-2 custom-scrollbar">
          {DOCTORS.map((doctor) => {
            const isSelected = selectedDoctor?.id === doctor.id;
            return (
              <div
                key={doctor.id}
                onClick={() => handleSelectDoctor(doctor)}
                className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#0F6D66] bg-[#F4FAF8]'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Checkbox */}
                  <div
                    className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                      isSelected
                        ? 'bg-[#0F6D66] border-[#0F6D66]'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && (
                      <svg
                        className="w-3 h-3 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>

                  {/* Avatar */}
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${doctor.avatarBg}`}
                  >
                    {doctor.initials}
                  </div>

                  {/* Name & Specialty */}
                  <div>
                    <p className="text-sm font-semibold text-slate-800 leading-tight">
                      {doctor.name}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {doctor.specialty}
                    </p>
                  </div>
                </div>

                {/* Fee */}
                <span className="text-sm font-semibold text-slate-800">
                  {doctor.fee} EGP
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 mt-2">
          Tick the doctor for this visit
        </p>
      </div>

      {/* DATE */}
      <div className="mb-5">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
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
                className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-1 border text-center transition-all ${
                  isSelected
                    ? 'bg-[#0F6D66] border-[#0F6D66] text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <span
                  className={`text-[11px] ${
                    isSelected ? 'text-teal-100' : 'text-slate-500'
                  }`}
                >
                  {item.day}
                </span>
                <span className="text-sm font-bold mt-0.5">{item.date}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TIME */}
      <div className="mb-5">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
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
                className={`rounded-xl py-2.5 text-xs font-semibold border transition-all ${
                  isSelected
                    ? 'bg-[#0F6D66] border-[#0F6D66] text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                {time}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 mt-2">
          Reception sets the time for each booking.
        </p>
      </div>

      {/* CONSULTATION FEE */}
      <div className="mb-5">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
          CONSULTATION FEE
        </label>
        <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 focus-within:border-[#0F6D66] transition-colors">
          <input
            type="number"
            value={consultationFee}
            onChange={(e) => setConsultationFee(Number(e.target.value))}
            className="w-full text-base font-semibold text-slate-800 focus:outline-none bg-transparent"
          />
          <span className="text-xs font-semibold text-slate-500 ml-2">EGP</span>
        </div>
      </div>

      {/* SUMMARY BAR */}
      <div className="mb-3 rounded-xl bg-[#092626] px-4 py-3 text-center">
        <p className="text-xs font-medium text-white tracking-wide">
          {patientName} &middot; {selectedDoctor?.name} &middot;{' '}
          {selectedDate.fullLabel} &middot; {selectedTime} &middot;{' '}
          {consultationFee || 0} EGP
        </p>
      </div>

      {/* PRIMARY ACTION BUTTON */}
      <div className="mb-4">
        <button
          type="button"
          onClick={handleBookAppointment}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0F6D66] hover:bg-[#0c5953] active:scale-[0.99] text-white text-sm font-semibold py-3 px-4 transition-all cursor-pointer"
        >
          <svg
            className="w-4 h-4"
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
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          Book opens the invoice page. Print it and hand it to the patient.
        </p>
      </div>

      {/* DIVIDER */}
      <hr className="border-slate-100 my-4" />

      {/* EMERGENCY ACTION BUTTON */}
      <div>
        <button
          type="button"
          onClick={handleEmergencyWalkIn}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#A8201A] hover:bg-[#8e1b16] active:scale-[0.99] text-white text-sm font-semibold py-3 px-4 transition-all cursor-pointer"
        >
          <svg
            className="w-4 h-4"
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
        <p className="text-xs text-slate-500 mt-2">
          Emergency cases skip booking and go straight to billing.
        </p>
      </div>
    </div>

  );
}

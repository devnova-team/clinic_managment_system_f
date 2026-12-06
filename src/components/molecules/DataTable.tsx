'use client';

import React, { useState } from 'react';

const PATIENTS = [
  {
    id: 1,
    initials: 'MH',
    name: 'Mariam Hassan',
    nationalId: '29803150101234',
    lastVisit: '02 Sep 2026',
    avatarStyle: 'bg-[#FDE3B4] text-[#6B4200]',
  },
  {
    id: 2,
    initials: 'OK',
    name: 'Omar Khaled',
    nationalId: '29512200102345',
    lastVisit: '18 Jul 2026',
    avatarStyle: 'bg-[#D3F1EC] text-[#0B4D46]',
  },
  {
    id: 3,
    initials: 'NA',
    name: 'Nour Ali',
    nationalId: '30001010103456',
    lastVisit: null,
    avatarStyle: 'bg-[#E0DCF8] text-[#33307A]',
  },
  {
    id: 4,
    initials: 'YA',
    name: 'Youssef Adel',
    nationalId: '29707120104567',
    lastVisit: '11 Aug 2026',
    avatarStyle: 'bg-[#F8D9D7] text-[#7D211D]',
  },
  {
    id: 5,
    initials: 'SI',
    name: 'Salma Ibrahim',
    nationalId: '30204250105678',
    lastVisit: '27 Sep 2026',
    avatarStyle: 'bg-[#DCEBD2] text-[#2F4A25]',
  },
  {
    id: 6,
    initials: 'HM',
    name: 'Hana Mostafa',
    nationalId: '29909090106789',
    lastVisit: '05 Oct 2026',
    avatarStyle: 'bg-[#BFEEE6] text-[#0B4D46]',
  },
  {
    id: 7,
    initials: 'TS',
    name: 'Tarek Samy',
    nationalId: '29406060107890',
    lastVisit: '21 Sep 2026',
    avatarStyle: 'bg-[#FDE3B4] text-[#6B4200]',
  },
  {
    id: 8,
    initials: 'DF',
    name: 'Dina Farouk',
    nationalId: '30105050108901',
    lastVisit: '14 Oct 2026',
    avatarStyle: 'bg-[#D3F1EC] text-[#0B4D46]',
  },
];

export default function RecentPatients({ patients = PATIENTS, onSelectPatient }) {
  const [selectedId, setSelectedId] = useState(3);

  const handleSelect = (patient) => {
    setSelectedId(patient.id);
    if (onSelectPatient) {
      onSelectPatient(patient);
    }
  };

  return (
    <section
      dir="ltr"
      className="w-full max-w-[740px] rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)] font-sans"
    >
      {/* Top Header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0B2A2E]">
          RECENT PATIENTS
        </h2>
        <span className="text-[13px] font-medium text-[#4B6467]">
          {patients.length} patients
        </span>
      </div>

      {/* Table */}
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
            {patients.map((patient) => {
              const isSelected = selectedId === patient.id;

              return (
                <tr
                  key={patient.id}
                  className="transition-colors hover:bg-[#EAF5F3]/50"
                >
                  {/* Patient Name + Avatar */}
                  <td className="whitespace-nowrap px-3 py-3.5 align-middle">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${patient.avatarStyle}`}
                      >
                        {patient.initials}
                      </span>
                      <span className="text-sm font-semibold text-[#0B2A2E]">
                        {patient.name}
                      </span>
                    </div>
                  </td>

                  {/* National ID */}
                  <td className="whitespace-nowrap px-3 py-3.5 align-middle text-sm font-medium tabular-nums text-[#0B2A2E]">
                    {patient.nationalId}
                  </td>

                  {/* Last Visit */}
                  <td className="whitespace-nowrap px-3 py-3.5 align-middle text-sm text-[#4B6467]">
                    {patient.lastVisit || '—'}
                  </td>

                  {/* Select Action */}
                  <td className="whitespace-nowrap px-3 py-3.5 text-right align-middle">
                    <button
                      type="button"
                      onClick={() => handleSelect(patient)}
                      className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-[13px] font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#0D7068] text-white border border-[#0D7068]'
                          : 'bg-white text-[#0B2A2E] border border-[#DDE6E4] hover:border-[#0D7068] hover:bg-[#EAF5F3]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Warning Footer Note */}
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
        <span>Search before registering to avoid duplicate patient records.</span>
      </div>
    </section>
  );
}
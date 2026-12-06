'use client';

import React, { useState } from 'react';

export type SearchPatientProps = {
  value?: string;
  onChange?: (value: string) => void;
  onNewPatient?: () => void;
};

export default function SearchPatient({
  value,
  onChange,
  onNewPatient,
}: SearchPatientProps) {
  // حالة داخلية احتياطية في حال لم يتم تمرير value من المكون الأب
  const [internalValue, setInternalValue] = useState('');

  // تحديد ما إذا كان الحقل مُداراً من الأب أم ذاتياً، مع حماية ضد null
  const isControlled = value !== undefined;
  const currentValue = String((isControlled ? value : internalValue) ?? '');

  const length = currentValue.length;
  const isTooShort = length > 0 && length < 14;
  const isTooLong = length > 14;
  const isValid = length === 14;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');

    if (!isControlled) {
      setInternalValue(digitsOnly);
    }
    onChange?.(digitsOnly);
  };

  const handleClear = () => {
    if (!isControlled) {
      setInternalValue('');
    }
    onChange?.('');
  };

  const getInputBorderStyle = () => {
    if (isTooLong) {
      return 'border-[#A8241F] focus-within:border-[#A8241F] focus-within:ring-2 focus-within:ring-[#A8241F]/15';
    }
    if (isTooShort) {
      return 'border-[#E29A1B] focus-within:border-[#E29A1B] focus-within:ring-2 focus-within:ring-[#E29A1B]/15';
    }
    if (isValid) {
      return 'border-[#0D7068] focus-within:border-[#0D7068] focus-within:ring-2 focus-within:ring-[#0D7068]/15';
    }
    return 'border-[#DDE6E4] focus-within:border-[#0D7068] focus-within:ring-2 focus-within:ring-[#0D7068]/15';
  };

  const renderHelperMessage = () => {
    if (isTooShort) {
      return (
        <span className="font-medium text-[#9A6200]">
          National ID must be 14 digits ({14 - length} digits remaining).
        </span>
      );
    }
    if (isTooLong) {
      return (
        <span className="font-medium text-[#A8241F]">
          National ID cannot exceed 14 digits ({length - 14} extra digits).
        </span>
      );
    }
    if (isValid) {
      return (
        <span className="font-medium text-[#0D7068]">
          Valid 14-digit National ID.
        </span>
      );
    }
    return (
      <span className="text-[#4B6467]">
        Reception searches by National ID only.
      </span>
    );
  };

  const getCounterColor = () => {
    if (isTooLong) return 'text-[#A8241F] font-bold';
    if (isTooShort) return 'text-[#9A6200] font-semibold';
    if (isValid) return 'text-[#0D7068] font-bold';
    return 'text-[#4B6467]';
  };

  return (
    <section
      dir="ltr"
      className="w-full rounded-[24px] border border-[#DDE6E4] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,42,46,0.22)] font-sans"
    >
      {/* Label */}
      <label
        htmlFor="national-id-search"
        className="mb-3 block text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#4B6467]"
      >
        SEARCH PATIENT BY NATIONAL ID
      </label>

      {/* Input + Action Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          className={`flex flex-1 items-center gap-2.5 rounded-[14px] border bg-white px-3.5 py-3 transition-all ${getInputBorderStyle()}`}
        >
          {/* Search Icon */}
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
            value={currentValue}
            onChange={handleInputChange}
            placeholder="Enter the 14-digit National ID"
            className="w-full bg-transparent text-sm font-medium tabular-nums text-[#0B2A2E] placeholder:font-normal placeholder:text-[#4B6467]/75 focus:outline-none"
          />

          {/* زر مسح سريع عند وجود نص */}
          {length > 0 && (
            <button
              type="button"
              onClick={handleClear}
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

        {/* + New Patient Button */}
        <button
          type="button"
          onClick={onNewPatient}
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

      {/* Bottom Helper Message & Digit Counter */}
      <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5 text-[13px]">
        <div>{renderHelperMessage()}</div>
        <span className={`shrink-0 tabular-nums ${getCounterColor()}`}>
          {length} / 14
        </span>
      </div>
    </section>
  );
}
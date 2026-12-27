"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import {
  getMyProfile,
  updateMyProfile,
} from "@/features/profile/services/profile.service";
import { ApiError } from "@/services/api";

import {
  FiActivity,
  FiCalendar,
  FiCheck,
  FiCreditCard,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiGrid,
  FiList,
  FiUser,
  FiUserPlus,
  FiX,
} from "react-icons/fi";

import {
  profileAccessByRole,
  profileTranslations,
} from "@/locales/profile";

import type {
  ProfileLanguage,
  ProfileRole,
  ProfileUser,
} from "@/features/profile/types/profile.types";

const emptyUser: ProfileUser = {
  name: "",
  nationalId: "",
  email: "",
};

const accessIcons = {
  receptionBooking: FiUserPlus,
  queue: FiList,
  billing: FiCreditCard,
  dashboard: FiGrid,
  consultation: FiActivity,
  profile: FiUser,
};

function getInitials(name: string) {
  const value = name
    .replace(/^Dr\.\s*/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return value || "--";
}

export function ProfilePage() {
  const { role } = useCurrentUser();

  const [language, setLanguage] = useState<ProfileLanguage>("en");
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [profileRole, setProfileRole] = useState<ProfileRole | null>(null);
  const [draft, setDraft] = useState<ProfileUser>(emptyUser);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const t = profileTranslations[language];
  const isArabic = language === "ar";
  const activeRole: ProfileRole = profileRole ?? role;
  const activeUser = profile ?? emptyUser;

  const loadProfile = useCallback(
    async (signal?: AbortSignal) => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await getMyProfile(signal);
        const loadedUser: ProfileUser = {
          name: data.name ?? "",
          nationalId: data.nationalId ?? "",
          email: data.email ?? "",
        };

        setProfile(loadedUser);
        setDraft(loadedUser);
        if (data.role) setProfileRole(data.role);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : isArabic
              ? "تعذّر الاتصال بالخادم لتحميل بيانات الملف الشخصي."
              : "Could not reach the server to load profile data."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [isArabic]
  );

useEffect(() => {
  void loadProfile();
}, [loadProfile]);

  const initials = getInitials(isEditing ? draft.name : activeUser.name);

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date()),
    [isArabic]
  );

  const startEditing = () => {
    if (!profile) return;
    setDraft(profile);
    setNewPassword("");
    setIsEditing(true);
    setNotice("");
    setErrorMessage("");
  };

  const cancelEditing = () => {
    setDraft(activeUser);
    setNewPassword("");
    setIsEditing(false);
    setShowPassword(false);
    setErrorMessage("");
  };

  const saveProfile = async () => {
    if (!profile || isSaving) return;

    setNotice("");
    setErrorMessage("");

    if (newPassword.length > 0 && newPassword.length < 8) {
      setErrorMessage(
        isArabic
          ? "كلمة المرور الجديدة يجب أن لا تقل عن 8 أحرف."
          : "New password must be at least 8 characters."
      );
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        name: draft.name.trim(),
        nationalId: draft.nationalId.trim(),
        email: draft.email.trim(),
        ...(newPassword.length > 0 ? { password: newPassword } : {}),
      };

      const updated = await updateMyProfile(payload);
      const nextUser: ProfileUser = {
        name: updated?.name ?? payload.name,
        nationalId: updated?.nationalId ?? payload.nationalId,
        email: updated?.email ?? payload.email,
      };

      setProfile(nextUser);
      setDraft(nextUser);
      if (updated?.role) setProfileRole(updated.role);

      setIsEditing(false);
      setNewPassword("");
      setShowPassword(false);
      setNotice(updated?.message || t.saveSuccess);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : isArabic
            ? "تعذّر حفظ التغييرات. تحققي من الاتصال بالخادم."
            : "Could not save changes. Please check your connection."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const updateDraft = (field: keyof ProfileUser, value: string) => {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const accessKeys = profileAccessByRole[activeRole];

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      lang={language}
      className="w-full overflow-x-hidden bg-bg font-body text-ink"
    >
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {t.pageTitle}
          </h1>
          <p className="mt-1 text-[13px] text-muted">{t.pageSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-line bg-surface p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              aria-pressed={!isArabic}
              className={`rounded-md px-3 py-1.5 text-[11px] font-bold transition-colors ${
                !isArabic
                  ? "bg-mint text-mint-ink"
                  : "text-muted hover:bg-bg"
              }`}
            >
              {t.languageEnglish}
            </button>

            <button
              type="button"
              onClick={() => setLanguage("ar")}
              aria-pressed={isArabic}
              className={`rounded-md px-3 py-1.5 text-[11px] font-bold transition-colors ${
                isArabic
                  ? "bg-mint text-mint-ink"
                  : "text-muted hover:bg-bg"
              }`}
            >
              {t.languageArabic}
            </button>
          </div>

          <div className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-muted shadow-sm">
            <FiCalendar size={15} className="text-brand" />
            <time dateTime={new Date().toISOString().slice(0, 10)}>
              {formattedDate}
            </time>
          </div>
        </div>
      </header>

      <section className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-rail p-4 text-white shadow-card sm:px-5 sm:py-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mint text-base font-extrabold text-mint-ink sm:size-14">
          {initials}
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-extrabold sm:text-xl">
            {isLoading
              ? isArabic
                ? "جاري التحميل..."
                : "Loading..."
              : isEditing
                ? draft.name || activeUser.name
                : activeUser.name || "—"}
          </h2>

          <span className="mt-1 inline-flex rounded-full bg-surface px-2.5 py-1 text-[10px] font-bold text-ink">
            {t.roles[activeRole]}
          </span>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={isSaving}
                className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/10 disabled:opacity-60"
              >
                <FiX size={16} />
                {t.cancel}
              </button>

              <button
                type="button"
                onClick={saveProfile}
                disabled={isSaving}
                className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-mint px-3 py-1.5 text-xs font-bold text-mint-ink shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FiCheck size={16} />
                {isSaving
                  ? isArabic
                    ? "جاري الحفظ..."
                    : "Saving..."
                  : t.saveChanges}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startEditing}
              disabled={isLoading || !profile}
              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-mint px-3 py-1.5 text-xs font-bold text-mint-ink shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiEdit2 size={16} />
              {t.editProfile}
            </button>
          )}
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(250px,0.9fr)]">
        <section className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
          <h2 className="text-base font-extrabold text-ink">
            {t.detailsTitle}
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block min-w-0">
              <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                {t.fields.fullName}
              </span>

              <input
                value={isEditing ? draft.name : activeUser.name}
                onChange={(event) => updateDraft("name", event.target.value)}
                readOnly={!isEditing || isSaving}
                autoComplete="name"
                className="min-h-10 w-full rounded-lg border border-line bg-bg px-2.5 py-2 text-xs text-ink outline-none transition placeholder:text-muted/60 focus:border-brand focus:ring-2 focus:ring-mint/20 read-only:cursor-default"
              />
            </label>

            <label className="block min-w-0">
              <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                {t.fields.nationalId}
              </span>

              <input
                value={isEditing ? draft.nationalId : activeUser.nationalId}
                onChange={(event) =>
                  updateDraft("nationalId", event.target.value)
                }
                readOnly={!isEditing || isSaving}
                inputMode="numeric"
                autoComplete="off"
                dir="ltr"
                className="min-h-10 w-full rounded-lg border border-line bg-bg px-2.5 py-2 text-xs text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-mint/20 read-only:cursor-default"
              />
            </label>

            <label className="block min-w-0">
              <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                {t.fields.email}
              </span>

              <input
                type="email"
                value={isEditing ? draft.email : activeUser.email}
                onChange={(event) => updateDraft("email", event.target.value)}
                readOnly={!isEditing || isSaving}
                autoComplete="email"
                dir="ltr"
                className="min-h-10 w-full rounded-lg border border-line bg-bg px-2.5 py-2 text-start text-xs text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-mint/20 read-only:cursor-default"
              />
            </label>

            <div className="block min-w-0">
              <label
                htmlFor="profile-new-password"
                className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-muted"
              >
                {t.fields.password}
              </label>

              {isEditing ? (
                <div className="relative">
                  <input
                    id="profile-new-password"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    disabled={isSaving}
                    placeholder={t.passwordPlaceholder}
                    autoComplete="new-password"
                    className="min-h-10 w-full rounded-lg border border-line bg-bg px-2.5 py-2 pe-10 text-xs text-ink outline-none transition placeholder:text-muted/60 focus:border-brand focus:ring-2 focus:ring-mint/20 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 end-2 grid w-8 place-items-center text-muted hover:text-ink"
                  >
                    {showPassword ? (
                      <FiEyeOff size={16} />
                    ) : (
                      <FiEye size={16} />
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex min-h-10 items-center rounded-lg border border-line bg-bg px-2.5 py-2 text-xs tracking-[0.2em] text-muted">
                  ••••••••
                </div>
              )}

              {isEditing && (
                <p className="mt-1.5 text-[11px] leading-5 text-muted">
                  {t.passwordHint}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
          <h2 className="text-sm font-extrabold text-ink">{t.accessTitle}</h2>
          <p className="mt-1 text-[11px] text-muted">{t.accessSubtitle}</p>

          <ul className="mt-3 space-y-1.5">
            {accessKeys.map((key) => {
              const Icon = accessIcons[key];

              return (
                <li key={key}>
                  <div className="flex min-h-9 items-center gap-2.5 rounded-lg border border-line bg-bg px-2.5 py-2 text-[11px] font-semibold text-ink">
                    <Icon size={14} className="shrink-0 text-brand" />
                    <span>{t.access[key]}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <span>{errorMessage}</span>

          {!profile && (
            <button
              type="button"
              onClick={() => void loadProfile()}
              className="rounded-lg border border-danger/40 px-3 py-1 text-xs font-bold hover:bg-danger/10"
            >
              {isArabic ? "إعادة المحاولة" : "Retry"}
            </button>
          )}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted shadow-sm"
        >
          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss"
            className="shrink-0 text-muted hover:text-ink"
          >
            <FiX size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
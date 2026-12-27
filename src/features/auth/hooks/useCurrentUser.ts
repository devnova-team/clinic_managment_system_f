"use client";

import { useEffect, useState } from "react";
import type { UserRole } from "../types/auth.types";

export type { UserRole };

export type CurrentUser = {
  id: string;
  name: string;
  role: UserRole;
  syndicateNo?: string;
  specialtyKey?: string;
};

type StoredSession = {
  user?: {
    id?: unknown;
    name?: unknown;
    role?: unknown;
  };
};

// المستخدم الافتراضي أثناء التطوير فقط قبل تسجيل الدخول
const MOCK_USER: CurrentUser = {
  id: "amr",
  name: "Dr. Amr Hassan",
  role: "doctor",
  syndicateNo: "204518",
  specialtyKey: "sp_amr",
};

const ROLE_USERS: Record<UserRole, CurrentUser> = {
  owner: {
    id: "owner-1",
    name: "Karim Nabil",
    role: "owner",
  },
  reception: {
    id: "reception-1",
    name: "Sara Mohamed",
    role: "reception",
  },
  doctor: MOCK_USER,
};

function normalizeRole(rawRole: unknown): UserRole | null {
  if (typeof rawRole !== "string") return null;
  const cleaned = rawRole.trim().toLowerCase().replace(/[\s-]+/g, "_");

  if (
    cleaned === "reception" ||
    cleaned === "receptionist" ||
    cleaned === "front_desk" ||
    cleaned === "frontdesk"
  ) {
    return "reception";
  }

  if (cleaned === "doctor" || cleaned === "physician") {
    return "doctor";
  }

  if (cleaned === "owner" || cleaned === "clinic_owner") {
    return "owner";
  }

  return null;
}

function readCurrentUser(): CurrentUser {
  if (typeof window === "undefined") return MOCK_USER;

  // 1) الجلسة الحقيقية بعد تسجيل الدخول
  try {
    const rawSession = localStorage.getItem("session");
    if (rawSession) {
      const parsed = JSON.parse(rawSession) as StoredSession;
      const sessionUser = parsed?.user;
      const normalizedRole = normalizeRole(sessionUser?.role);
      const userId =
        typeof sessionUser?.id === "string" || typeof sessionUser?.id === "number"
          ? String(sessionUser.id).trim()
          : "";

      if (
        sessionUser &&
        userId &&
        typeof sessionUser.name === "string" &&
        sessionUser.name.trim() &&
        normalizedRole
      ) {
        return {
          id: userId,
          name: sessionUser.name.trim(),
          role: normalizedRole,
        };
      }

      if (sessionUser && !normalizedRole) {
        console.warn("Unrecognized role in session:", sessionUser.role);
      }
    }
  } catch {
    localStorage.removeItem("session");
  }

  // 2) وضع المعاينة المؤقت للتطوير
  const savedRole = localStorage.getItem("preview-role");
  const previewRole = normalizeRole(savedRole);

  if (previewRole) {
    return ROLE_USERS[previewRole];
  }

  localStorage.removeItem("preview-role");
  return MOCK_USER;
}

export function useCurrentUser(): CurrentUser {
  const [user, setUser] = useState<CurrentUser>(MOCK_USER);

  useEffect(() => {
    const syncUser = () => setUser(readCurrentUser());

    syncUser();
    window.addEventListener("session-changed", syncUser);
    window.addEventListener("storage", syncUser);

    return () => {
      window.removeEventListener("session-changed", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  return user;
}
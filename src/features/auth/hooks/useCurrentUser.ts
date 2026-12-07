
"use client";

import { useState, useEffect } from "react";

export type UserRole = "owner" | "reception" | "doctor";

export type CurrentUser = {
  id: string;
  name: string;
  role: UserRole;
  syndicateNo?: string;
  specialtyKey?: string;
};

// المستخدم الافتراضي أثناء التطوير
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

const VALID_ROLES: UserRole[] = ["owner", "reception", "doctor"];

export function useCurrentUser(): CurrentUser {
  const [user, setUser] = useState<CurrentUser>(MOCK_USER);

  useEffect(() => {
    const savedRole = localStorage.getItem("preview-role");

    const previewRole = VALID_ROLES.find(
      (role) => role === savedRole
    );

    if (previewRole) {
      setUser(ROLE_USERS[previewRole]);
    } else {
      localStorage.removeItem("preview-role");
      setUser(MOCK_USER);
    }
  }, []);

  return user;
}

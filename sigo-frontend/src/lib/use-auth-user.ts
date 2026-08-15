"use client";

import { useEffect, useState } from "react";
import { AUTH_CHANGE_EVENT, getUserFromToken } from "@/services/auth";
import type { AuthUser } from "@/types/entities";

export function useAuthUser() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    function syncUser() {
      setUser(getUserFromToken());
    }

    syncUser();
    window.addEventListener(AUTH_CHANGE_EVENT, syncUser);

    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncUser);
    };
  }, []);

  return user;
}

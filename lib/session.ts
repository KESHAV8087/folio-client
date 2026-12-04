"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { create } from "zustand";
import type { Role, User } from "./types";

type SessionState = {
  user: User | null;
  ready: boolean;
  setUser: (user: User | null) => void;
};

export const useSession = create<SessionState>()((set) => ({
  user: null,
  ready: false,
  setUser: (user) => set({ user, ready: true }),
}));

// Pages that need identity call this; signed-out visitors go to /login and come back after.
export function useRequireUser(roles?: Role[]) {
  const { user, ready } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);
  const allowed = !!user && (!roles || roles.includes(user.role));
  return { user, ready, allowed };
}

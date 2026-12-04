"use client";
import { useEffect } from "react";
import * as api from "@/lib/api";
import { useSession } from "@/lib/session";

// Restores the signed-in user from the server session once per page load.
export default function SessionLoader() {
  const ready = useSession((s) => s.ready);
  const setUser = useSession((s) => s.setUser);
  useEffect(() => {
    if (ready) return;
    api.session().then(setUser).catch(() => setUser(null));
  }, [ready, setUser]);
  return null;
}

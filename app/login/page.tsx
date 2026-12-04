"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as api from "@/lib/api";
import { useSession } from "@/lib/session";
import PasswordInput from "@/components/PasswordInput";
import { ErrorBox, inputClass, labelClass, primaryButton } from "@/components/ui";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const { user, ready, setUser } = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace(next);
  }, [ready, user, router, next]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) return setError("Enter your username and password.");
    setBusy(true);
    try {
      setUser(await api.login(username.trim(), password));
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl border border-line bg-white p-6 shadow-sm sm:p-8">
      <h1 className="font-serif text-3xl font-bold">Welcome back</h1>
      <p className="mb-6 mt-1 text-muted">Sign in with your username to shelve, review, and follow.</p>
      {params.get("next") && <p className="mb-4 rounded-md bg-brand-soft p-3 text-sm text-brand-dark">Please sign in to continue.</p>}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-username" className={labelClass}>Username</label>
          <input id="login-username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="your username"
            autoComplete="username" className={inputClass} />
        </div>
        <div>
          <label htmlFor="login-password" className={labelClass}>Password</label>
          <PasswordInput id="login-password" value={password} onChange={setPassword} placeholder="your password" autoComplete="current-password" />
        </div>
        {error && <ErrorBox message={error} />}
        <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>{busy ? "Signing in…" : "Log in"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New to Folio? <Link href={`/register${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand hover:underline">Create an account</Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

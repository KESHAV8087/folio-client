"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FaBookOpen, FaListUl } from "react-icons/fa6";
import * as api from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Role } from "@/lib/types";
import PasswordInput from "@/components/PasswordInput";
import { ErrorBox, inputClass, labelClass, primaryButton } from "@/components/ui";

const ROLES: { value: Role; title: string; text: string; icon: React.ReactNode }[] = [
  { value: "READER", title: "Reader", text: "Keep shelves of books you want to read, are reading, and have read. Write reviews.", icon: <FaBookOpen aria-hidden /> },
  { value: "CURATOR", title: "Curator", text: "Publish curated reading lists for the community. Write reviews.", icon: <FaListUl aria-hidden /> },
];

type Errors = Partial<Record<"username" | "password" | "confirm" | "email" | "form", string>>;

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setUser = useSession((s) => s.setUser);
  const [role, setRole] = useState<Role>("READER");
  const [form, setForm] = useState({ username: "", password: "", confirm: "", firstName: "", lastName: "", email: "", expertise: "", readingGoal: "12" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const validate = (): Errors => {
    const e: Errors = {};
    if (!/^[a-zA-Z0-9_.]{3,30}$/.test(form.username)) e.username = "Use 3 to 30 letters, numbers, dots or underscores.";
    if (form.password.length < 6) e.password = "Use at least 6 characters.";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email or leave it blank.";
    return e;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const user = await api.register({
        username: form.username, password: form.password, role,
        firstName: form.firstName, lastName: form.lastName, email: form.email,
        ...(role === "READER" ? { readingGoal: Number(form.readingGoal) || 12 } : { expertise: form.expertise }),
      });
      setUser(user);
      router.push(params.get("next") || "/profile");
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Could not register." });
      setBusy(false);
    }
  };

  const fieldError = (msg?: string) => (msg ? <p className="mt-1 text-sm text-red-700" role="alert">{msg}</p> : null);

  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-line bg-white p-6 shadow-sm sm:p-8">
      <h1 className="font-serif text-3xl font-bold">Join Folio</h1>
      <p className="mb-6 mt-1 text-muted">Choose how you want to use Folio. You can browse and search without an account.</p>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <fieldset>
          <legend className={labelClass}>I want to join as a</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLES.map((r) => (
              <label key={r.value} className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${role === r.value ? "border-brand bg-brand-soft" : "border-line hover:border-brand"}`}>
                <input type="radio" name="role" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} className="mt-1 accent-[#1f5f4a]" />
                <span>
                  <span className="flex items-center gap-2 font-semibold">{r.icon} {r.title}</span>
                  <span className="mt-1 block text-sm text-muted">{r.text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-first" className={labelClass}>First name</label>
            <input id="reg-first" value={form.firstName} onChange={set("firstName")} placeholder="Jane" className={inputClass} autoComplete="given-name" />
          </div>
          <div>
            <label htmlFor="reg-last" className={labelClass}>Last name</label>
            <input id="reg-last" value={form.lastName} onChange={set("lastName")} placeholder="Doe" className={inputClass} autoComplete="family-name" />
          </div>
          <div>
            <label htmlFor="reg-username" className={labelClass}>Username</label>
            <input id="reg-username" value={form.username} onChange={set("username")} placeholder="jane_reads" className={inputClass} autoComplete="username" />
            {fieldError(errors.username)}
          </div>
          <div>
            <label htmlFor="reg-email" className={labelClass}>Email (private)</label>
            <input id="reg-email" type="email" value={form.email} onChange={set("email")} placeholder="jane@example.com" className={inputClass} autoComplete="email" />
            {fieldError(errors.email)}
          </div>
          <div>
            <label htmlFor="reg-password" className={labelClass}>Password</label>
            <PasswordInput id="reg-password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} placeholder="at least 6 characters" autoComplete="new-password" />
            {fieldError(errors.password)}
          </div>
          <div>
            <label htmlFor="reg-confirm" className={labelClass}>Confirm password</label>
            <PasswordInput id="reg-confirm" value={form.confirm} onChange={(v) => setForm({ ...form, confirm: v })} placeholder="type it again" autoComplete="new-password" />
            {fieldError(errors.confirm)}
          </div>
          {role === "READER" ? (
            <div>
              <label htmlFor="reg-goal" className={labelClass}>Books to read this year</label>
              <input id="reg-goal" type="number" min={0} value={form.readingGoal} onChange={set("readingGoal")} placeholder="12" className={`${inputClass} text-right`} />
            </div>
          ) : (
            <div>
              <label htmlFor="reg-expertise" className={labelClass}>Your expertise</label>
              <input id="reg-expertise" value={form.expertise} onChange={set("expertise")} placeholder="Classic science fiction" className={inputClass} />
            </div>
          )}
        </div>

        {errors.form && <ErrorBox message={errors.form} />}
        <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>{busy ? "Creating your account…" : "Create account"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account? <Link href="/login" className="font-semibold text-brand hover:underline">Log in</Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}

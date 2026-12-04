"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaBars, FaBookOpen, FaHouse, FaListUl, FaMagnifyingGlass, FaPlus, FaRightFromBracket, FaShieldHalved, FaXmark } from "react-icons/fa6";
import * as api from "@/lib/api";
import { displayName, initials, ROLE_LABEL } from "@/lib/format";
import { useSession } from "@/lib/session";

export default function Navbar() {
  const { user, ready, setUser } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const links: { href: string; label: string; icon: React.ReactNode }[] = [
    { href: "/", label: "Home", icon: <FaHouse aria-hidden /> },
    { href: "/search", label: "Search", icon: <FaMagnifyingGlass aria-hidden /> },
  ];
  if (user?.role === "READER") links.push({ href: "/profile#shelves", label: "My shelves", icon: <FaBookOpen aria-hidden /> });
  if (user?.role === "CURATOR") {
    links.push({ href: "/profile#lists", label: "My lists", icon: <FaListUl aria-hidden /> });
    links.push({ href: "/lists/new", label: "New list", icon: <FaPlus aria-hidden /> });
  }
  if (user?.role === "ADMIN") links.push({ href: "/admin", label: "Admin", icon: <FaShieldHalved aria-hidden /> });

  const isActive = (href: string) => {
    const path = href.split("#")[0];
    return path === "/" ? pathname === "/" : pathname.startsWith(path);
  };

  // Log in and Register return you to the page you were on.
  const back = pathname === "/" || pathname.startsWith("/login") || pathname.startsWith("/register") ? "" : `?next=${encodeURIComponent(pathname)}`;

  const signOut = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setOpen(false);
      router.push("/");
    }
  };

  const linkClass = (href: string) =>
    `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
      isActive(href) ? "bg-brand-soft text-brand-dark" : "text-ink hover:bg-paper"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <nav className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3" aria-label="Main">
        <Link href="/" className="flex items-center gap-2 font-serif text-2xl font-bold text-brand" aria-label="Folio home">
          <FaBookOpen aria-hidden className="text-xl" /> Folio
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={linkClass(l.href)} aria-current={isActive(l.href) ? "page" : undefined}>
                {l.icon} {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {ready && user && (
            <>
              <Link href="/profile" className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 hover:bg-paper" title="Your profile">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{initials(user)}</span>
                <span className="text-sm">
                  <span className="font-semibold">{displayName(user)}</span>
                  <span className="ml-2 rounded bg-brand-soft px-1.5 py-0.5 text-xs text-brand-dark">{ROLE_LABEL[user.role]}</span>
                </span>
              </Link>
              <button type="button" onClick={signOut} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted hover:bg-paper hover:text-ink">
                <FaRightFromBracket aria-hidden /> Log out
              </button>
            </>
          )}
          {ready && !user && (
            <>
              <Link href={`/login${back}`} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-paper">Log in</Link>
              <Link href={`/register${back}`} className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">Register</Link>
            </>
          )}
        </div>

        <button type="button" className="ml-auto rounded-md p-2 md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <FaXmark className="text-xl" /> : <FaBars className="text-xl" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-line bg-white px-4 py-3 md:hidden">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className={linkClass(l.href)}>
                  {l.icon} {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-line pt-3">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <Link href="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{initials(user)}</span>
                  <span className="text-sm font-semibold">{displayName(user)} <span className="font-normal text-muted">({ROLE_LABEL[user.role]})</span></span>
                </Link>
                <button type="button" onClick={signOut} className="rounded-md px-3 py-2 text-sm text-muted">Log out</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link href={`/login${back}`} onClick={() => setOpen(false)} className="flex-1 rounded-md border border-line px-3 py-2 text-center text-sm">Log in</Link>
                <Link href={`/register${back}`} onClick={() => setOpen(false)} className="flex-1 rounded-md bg-brand px-3 py-2 text-center text-sm font-semibold text-white">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

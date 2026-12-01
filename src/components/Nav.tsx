"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "הקורס" },
  { href: "/practice", label: "בנק שאלות" },
  { href: "/glossary", label: "מושגים" },
  { href: "/interview", label: "ראיון" },
  { href: "/settings", label: "הגדרות" },
];

export function Nav() {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" || path.startsWith("/m/") : path.startsWith(href));

  function toggleTheme() {
    const root = document.documentElement;
    const cur = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    root.dataset.theme = cur === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("mlc-theme", root.dataset.theme);
    } catch {}
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-4 sm:px-6">
        <Link href="/" className="whitespace-nowrap font-bold">
          <span className="hidden sm:inline">AI Solutions </span>
          <span className="text-accent">Engineer</span>
        </Link>
        <nav className="flex min-w-0 flex-1 gap-0.5 overflow-x-auto sm:gap-1" aria-label="ניווט ראשי">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active(l.href) ? "page" : undefined}
              className={`whitespace-nowrap rounded-lg px-2 py-1.5 text-sm sm:px-2.5 ${active(l.href) ? "bg-accent-soft font-medium text-accent" : "text-muted hover:text-text"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <button className="btn px-2.5 py-1.5 text-base leading-none" onClick={toggleTheme} aria-label="החלפת מצב תצוגה" title="מצב בהיר/כהה">
          ◐
        </button>
      </div>
    </header>
  );
}

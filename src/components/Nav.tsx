"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/", label: "היום" },
  { href: "/learn", label: "מפת לימוד" },
  { href: "/review", label: "חזרה מרווחת" },
  { href: "/practice", label: "תרגילים" },
  { href: "/projects", label: "פרויקטים" },
  { href: "/interview", label: "ראיון" },
  { href: "/tools/cost", label: "מחשבון עלות" },
  { href: "/method", label: "השיטה" },
  { href: "/settings", label: "הגדרות" },
];

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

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
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="font-bold whitespace-nowrap">
          AI Solutions <span className="text-accent">Engineer</span>
        </Link>
        <nav className="hidden flex-1 flex-wrap gap-1 lg:flex" aria-label="ניווט ראשי">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-2.5 py-1.5 text-sm ${active(l.href) ? "bg-accent-soft text-accent font-medium" : "text-muted hover:text-text"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <button className="btn px-2.5 py-1.5 text-base leading-none" onClick={toggleTheme} aria-label="החלפת מצב תצוגה" title="מצב בהיר/כהה">
            ◐
          </button>
          <button className="btn px-2.5 py-1.5 text-sm lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            תפריט
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border px-4 py-2 lg:hidden" aria-label="ניווט ראשי">
          <div className="grid grid-cols-2 gap-1">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm ${active(l.href) ? "bg-accent-soft text-accent font-medium" : "text-muted"}`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

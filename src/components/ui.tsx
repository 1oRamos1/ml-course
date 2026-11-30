import Link from "next/link";
import type { ReactNode } from "react";

/** Renders a short string with **bold**, `code` and <b>bold</b> (from trusted content files only). */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|<b>[^<]+<\/b>)/g);
  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (part.startsWith("<b>")) return <strong key={i}>{part.slice(3, -4)}</strong>;
        if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
        return part;
      })}
    </span>
  );
}

export function ProgressBar({ value, label, tone = "accent" }: { value: number; label?: string; tone?: "accent" | "good" }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="w-full" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
        <div className={`h-full rounded-full ${tone === "good" ? "bg-good" : "bg-accent"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Callout({ tone = "info", children }: { tone?: "info" | "good" | "warn" | "bad"; children: ReactNode }) {
  const cls = {
    info: "bg-accent-soft border-accent/30",
    good: "bg-good-soft border-good/30",
    warn: "bg-warn-soft border-warn/30",
    bad: "bg-bad-soft border-bad/30",
  }[tone];
  return <div className={`rounded-xl border px-4 py-3 text-sm ${cls}`}>{children}</div>;
}

export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="code-block">
      <code>{code}</code>
    </pre>
  );
}

/** Error box; when the problem is the API key, links to the settings page. */
export function ErrorBox({ message }: { message: string }) {
  const needsSettings = message.includes("עמוד ההגדרות");
  return (
    <Callout tone="bad">
      {message}
      {needsSettings && (
        <>
          {" "}
          <Link href="/settings" className="font-medium text-accent underline">
            להגדרות ←
          </Link>
        </>
      )}
    </Callout>
  );
}

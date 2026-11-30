import type { Block } from "@/content/types";
import { CodeBlock, Rich } from "./ui";

const CALLOUT = {
  example: { label: "דוגמה", cls: "border-accent/30 bg-accent-soft" },
  tip: { label: "טיפ", cls: "border-good/30 bg-good-soft" },
  warn: { label: "שימו לב", cls: "border-warn/40 bg-warn-soft" },
  analogy: { label: "במילים פשוטות", cls: "border-border bg-surface-2" },
  key: { label: "חשוב לזכור", cls: "border-accent/40 bg-accent-soft" },
} as const;

export function LessonContent({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4 leading-8">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  );
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.type) {
    case "h":
      return <h2 className="pt-4 text-xl font-bold first:pt-0">{b.text}</h2>;
    case "p":
      return (
        <p>
          <Rich text={b.text} />
        </p>
      );
    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className={`space-y-2 ps-6 ${b.ordered ? "list-decimal" : "list-disc"}`}>
          {b.items.map((it, i) => (
            <li key={i}>
              <Rich text={it} />
            </li>
          ))}
        </Tag>
      );
    }
    case "callout": {
      const c = CALLOUT[b.tone];
      return (
        <aside className={`rounded-xl border px-4 py-3 ${c.cls}`}>
          <div className="mb-1 text-sm font-bold">{b.title ?? c.label}</div>
          <div className="text-[0.95rem] leading-7">
            <Rich text={b.text} />
          </div>
        </aside>
      );
    }
    case "code":
      return (
        <figure>
          {b.caption && <figcaption className="mb-1 text-sm text-muted">{b.caption}</figcaption>}
          <CodeBlock code={b.code} />
        </figure>
      );
    case "walkthrough":
      return (
        <figure className="space-y-3">
          {b.caption && <figcaption className="text-sm text-muted">{b.caption}</figcaption>}
          <NumberedCode code={b.code} />
          <ol className="space-y-2">
            {b.steps.map((s, i) => (
              <li key={i} className="flex gap-3 rounded-xl bg-surface-2 px-3 py-2 text-[0.95rem] leading-7">
                <span className="mt-0.5 h-fit shrink-0 rounded-md bg-accent px-2 text-xs font-bold leading-6 text-white tabular-nums dark:text-bg" dir="ltr">
                  {s.lines}
                </span>
                <span>
                  <Rich text={s.text} />
                </span>
              </li>
            ))}
          </ol>
        </figure>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[520px] text-sm leading-6">
            <thead className="bg-surface-2">
              <tr>
                {b.headers.map((h) => (
                  <th key={h} className="px-3 py-2 text-start font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className="border-t border-border align-top">
                  {r.map((c, j) => (
                    <td key={j} className={`px-3 py-2 ${j === 0 ? "font-medium" : ""}`}>
                      <Rich text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "flow":
      return (
        <figure className="rounded-xl border border-border bg-surface p-4">
          <ol className="flex flex-wrap items-center gap-2 text-sm">
            {b.steps.map((s, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="rounded-lg bg-accent-soft px-3 py-1.5 font-medium">{s}</span>
                {i < b.steps.length - 1 && (
                  <span className="text-muted" aria-hidden>
                    ←
                  </span>
                )}
              </li>
            ))}
          </ol>
          {b.caption && <figcaption className="mt-3 text-sm text-muted">{b.caption}</figcaption>}
        </figure>
      );
  }
}

/** Code with line numbers, so walkthrough steps can point at lines. */
export function NumberedCode({ code }: { code: string }) {
  const lines = code.split("\n");
  return (
    <pre className="code-block">
      <code>
        {lines.map((l, i) => (
          <span key={i} className="block">
            <span className="me-4 inline-block w-5 select-none text-end text-muted/70">{i + 1}</span>
            {l || " "}
          </span>
        ))}
      </code>
    </pre>
  );
}

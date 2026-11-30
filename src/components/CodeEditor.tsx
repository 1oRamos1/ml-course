"use client";

import type { KeyboardEvent } from "react";

/** Plain textarea editor: LTR, monospace, Tab inserts 4 spaces, Ctrl/Cmd+Enter runs. */
export function CodeEditor({
  value,
  onChange,
  onRun,
  rows = 18,
  label = "עורך קוד",
}: {
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  rows?: number;
  label?: string;
}) {
  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      const el = e.currentTarget;
      const { selectionStart: s, selectionEnd: end } = el;
      const next = value.slice(0, s) + "    " + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => el.setSelectionRange(s + 4, s + 4));
    }
  }
  return (
    <textarea
      aria-label={label}
      dir="ltr"
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      className="code w-full resize-y rounded-xl border border-border bg-code p-3 text-left text-[0.85rem] leading-6 outline-none focus:border-accent"
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
    />
  );
}

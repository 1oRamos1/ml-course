"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GLOSSARY } from "@/content/glossary";
import { MODULES, getLesson } from "@/content/course";
import { PageHeader } from "@/components/ui";

export default function GlossaryPage() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const groups = useMemo(() => {
    const hits = GLOSSARY.filter((e) => !q || e.term.toLowerCase().includes(q) || e.def.toLowerCase().includes(q));
    return MODULES.map((m) => ({
      module: m,
      entries: hits.filter((e) => e.lesson.startsWith(`${m.id}/`)),
    })).filter((g) => g.entries.length);
  }, [q]);

  const total = groups.reduce((s, g) => s + g.entries.length, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="מילון מושגים" subtitle={`${GLOSSARY.length} המושגים של הקורס, בהגדרה קצרה, עם קישור לשיעור שבו הם מוסברים לעומק.`} />
      <div className="card sticky top-16 z-10 p-3">
        <input
          type="search"
          dir="auto"
          aria-label="חיפוש מושג"
          placeholder="חיפוש: RAG, טוקן, הרשאות..."
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none focus:border-accent"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {q && <div className="mt-2 text-sm text-muted">{total} תוצאות</div>}
      </div>

      {groups.map(({ module: m, entries }) => (
        <section key={m.id} aria-labelledby={`g-${m.id}`}>
          <h2 id={`g-${m.id}`} className="mb-3 text-lg font-bold">
            מודול {m.number}: {m.title}
          </h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            {entries.map((e) => {
              const [moduleId, lessonId] = e.lesson.split("/");
              const l = getLesson(moduleId, lessonId);
              return (
                <div key={e.term} className="card p-4">
                  <dt className="font-bold" dir="auto">
                    {e.term}
                  </dt>
                  <dd className="mt-1 text-sm leading-6">{e.def}</dd>
                  {l && (
                    <dd className="mt-2 text-sm">
                      <Link href={`/m/${moduleId}/${lessonId}/`} className="text-accent hover:underline">
                        לשיעור: {l.lesson.title} ←
                      </Link>
                    </dd>
                  )}
                </div>
              );
            })}
          </dl>
        </section>
      ))}
      {total === 0 && <p className="text-muted">לא נמצא מושג. נסו מילה אחרת.</p>}
    </div>
  );
}

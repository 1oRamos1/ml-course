import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PHASES } from "@/content";
import { PhaseView } from "./PhaseView";

export function generateStaticParams() {
  return PHASES.map((p) => ({ phase: String(p.id) }));
}

export default async function PhasePage({ params }: { params: Promise<{ phase: string }> }) {
  const { phase } = await params;
  const ph = PHASES.find((p) => String(p.id) === phase);
  if (!ph) notFound();
  return (
    <Suspense>
      <PhaseView phaseId={ph.id} />
    </Suspense>
  );
}

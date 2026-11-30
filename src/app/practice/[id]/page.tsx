import { notFound } from "next/navigation";
import { EXERCISES } from "@/content";
import { ExerciseView } from "./ExerciseView";

export function generateStaticParams() {
  return EXERCISES.map((e) => ({ id: e.id }));
}

export default async function ExercisePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!EXERCISES.some((e) => e.id === id)) notFound();
  return <ExerciseView id={id} />;
}

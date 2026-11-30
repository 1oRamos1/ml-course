import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MODULES, getLesson } from "@/content/course";
import { LessonView } from "./LessonView";

export function generateStaticParams() {
  return MODULES.flatMap((m) => m.lessons.map((l) => ({ module: m.id, lesson: l.id })));
}

export default async function LessonPage({ params }: { params: Promise<{ module: string; lesson: string }> }) {
  const { module, lesson } = await params;
  if (!getLesson(module, lesson)) notFound();
  return (
    <Suspense>
      <LessonView moduleId={module} lessonId={lesson} />
    </Suspense>
  );
}

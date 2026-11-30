import { notFound } from "next/navigation";
import { PROJECTS } from "@/content";
import { ProjectView } from "./ProjectView";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!PROJECTS.some((p) => p.id === id)) notFound();
  return <ProjectView id={id} />;
}

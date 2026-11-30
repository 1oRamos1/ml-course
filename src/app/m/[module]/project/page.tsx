import { notFound } from "next/navigation";
import { MODULES, getModule } from "@/content/course";
import { ProjectView } from "./ProjectView";

export function generateStaticParams() {
  return MODULES.filter((m) => m.project).map((m) => ({ module: m.id }));
}

export default async function ProjectPage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  if (!getModule(module)?.project) notFound();
  return <ProjectView moduleId={module} />;
}

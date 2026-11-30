import { notFound } from "next/navigation";
import { MODULES, getModule } from "@/content/course";
import { ModuleView } from "./ModuleView";

export function generateStaticParams() {
  return MODULES.map((m) => ({ module: m.id }));
}

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  if (!getModule(module)) notFound();
  return <ModuleView moduleId={module} />;
}

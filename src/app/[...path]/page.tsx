import DynamicRenderer from "@/components/engine/DynamicRenderer";
import { demoConfig } from "@/lib/demo-config";
import { notFound } from "next/navigation";

export default async function DynamicPage({ params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  const path = `/${resolvedParams.path.join('/')}`;
  const page = demoConfig.pages.find(p => p.path === path);

  if (!page) {
    notFound();
  }

  return (
    <DynamicRenderer page={page} config={demoConfig} />
  );
}

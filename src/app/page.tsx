import DynamicRenderer from "@/components/engine/DynamicRenderer";
import { demoConfig } from "@/lib/demo-config";

export default function Home() {
  const homePage = demoConfig.pages.find(p => p.path === '/') || demoConfig.pages[0];

  return (
    <DynamicRenderer page={homePage} config={demoConfig} />
  );
}

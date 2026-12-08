import { createFileRoute } from "@tanstack/react-router";
import { Eye } from "lucide-react";

import { ComingSoon } from "@/components/common/ComingSoon";

export const Route = createFileRoute("/_authenticated/skills")({
  head: () => ({ meta: [{ title: "Mentalist Skills — Mentalist" }] }),
  component: Page,
});

function Page() {
  return (
    <ComingSoon
      icon={Eye}
      eyebrow="sk.eyebrow"
      title="sk.title"
      description="sk.desc"
      planned={["sk.p1", "sk.p2", "sk.p3", "sk.p4"]}
      note="sk.note"
    />
  );
}

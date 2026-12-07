import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/common/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Use — Mentalist" },
      { name: "description", content: "Terms of Use for Mentalist." },
    ],
  }),
  component: () => <LegalPage kind="terms" />,
});

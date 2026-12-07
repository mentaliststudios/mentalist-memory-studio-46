import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/common/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Mentalist" },
      { name: "description", content: "Privacy Policy for Mentalist." },
    ],
  }),
  component: () => <LegalPage kind="privacy" />,
});

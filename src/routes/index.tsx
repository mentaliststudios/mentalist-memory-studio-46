import { createFileRoute, redirect } from "@tanstack/react-router";

import { Landing } from "@/components/landing/Landing";
import { supabase } from "@/integrations/supabase/client";

// Signed-in people go straight to the Dashboard; everyone else sees the public home page.
export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Mentalist — Make your memory extraordinary" },
      {
        name: "description",
        content: "Train your memory with Memory Palaces, proven techniques and playful practice.",
      },
      { property: "og:title", content: "Mentalist — Make your memory extraordinary" },
      {
        property: "og:description",
        content: "Train your memory with Memory Palaces, proven techniques and playful practice.",
      },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard", replace: true });
  },
  component: Landing,
});

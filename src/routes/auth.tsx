import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/AuthPage";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in to FeeBook" },
      { name: "description", content: "Sign in to FeeBook or create your account." },
      { property: "og:title", content: "Sign in to FeeBook" },
      { property: "og:description", content: "Sign in to FeeBook or create your account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

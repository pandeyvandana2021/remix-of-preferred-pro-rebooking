import { createFileRoute } from "@tanstack/react-router";
import { Prototype } from "@/components/uc/Prototype";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ProConnect | Urban Company Beauty & Grooming" },
      { name: "description", content: "Explore separate beauty and grooming journeys with Asha and Raja: save your Preferred Pro, set Smart Preferences and try flexible repeat bookings." },
      { property: "og:title", content: "ProConnect | Urban Company Beauty & Grooming" },
      { property: "og:description", content: "Your preferred professional. Your time. Your way. Smart Preferences and flexible booking for beauty and grooming." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Prototype,
});

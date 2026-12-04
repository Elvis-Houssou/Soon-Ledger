import type { Metadata } from "next";
import { ReviewsPage } from "@/features/reviews/components/reviews-page";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

export const metadata: Metadata = { title: "Revues" };

export default function Reviews() {
  return <ReviewsPage />;
}

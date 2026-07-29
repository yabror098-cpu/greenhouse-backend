import type { Metadata } from "next";
import { ResultsView } from "@/components/results/results-view";

export const metadata: Metadata = {
  title: "Tahlil natijalari",
};

export default function ResultsPage() {
  return <ResultsView />;
}

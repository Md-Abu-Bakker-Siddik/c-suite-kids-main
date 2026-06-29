import { getPhaseWithQuestionsAndProgress } from "@/actions/queries";
import { notFound } from "next/navigation";
import PhasePageClient from "./phase-client";
import { PhaseWithQuestionsAndProgress } from "@/types/level.types";

// Server component
export default async function Page({ params }: {params: Promise<{ phase_id: string }>}) {
  const { phase_id } = await params;

  const phase = await getPhaseWithQuestionsAndProgress(phase_id) as PhaseWithQuestionsAndProgress;

  if (!phase) {
    return notFound();
  }

  return <PhasePageClient phase={phase} />;
}

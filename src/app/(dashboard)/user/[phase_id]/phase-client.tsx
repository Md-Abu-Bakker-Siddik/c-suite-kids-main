import PhaseQuestions from "./phase-questions";
import { PhaseWithQuestionsAndProgress } from "@/types/level.types";
import ProgressBar from "@/components/progress-bar";
import { getPhaseProgress } from "@/actions/queries";

export default async function PhasePageClient({ phase }: { phase: PhaseWithQuestionsAndProgress }) {
  const phaseProgress = await getPhaseProgress({ phaseId: phase.id })
  return (
    <div className="container py-6">
      <h1 className="text-2xl font-bold mb-6">{phase.title}</h1>
      <div className="mb-8 rounded-lg border border-primary/20 bg-card p-6 sm:p-6 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-md font-semibold text-foreground sm:text-lg">Phase Progress</h2>
          <span className="text-lg font-bold text-primary sm:text-xl">{phaseProgress}%</span>
        </div>

        <ProgressBar showCount={false} value={phaseProgress} />
      </div>
      <PhaseQuestions phase={phase} />
    </div>
  );
}
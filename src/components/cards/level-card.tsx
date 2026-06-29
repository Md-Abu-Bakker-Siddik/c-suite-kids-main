import { PhaseCard } from "@/components/cards/phase-card"
import EditLevelDialog from "../dialogs/edit-level-dialog"
import InsertPhaseDialog from "../dialogs/insert-phase-dialog"
import { LevelCardProps } from "@/types/level.types"

export default function LevelCard({
  level, render_for, isAccessible
}: LevelCardProps) {

  const isLocked = !isAccessible

  return (
    <div className="space-y-4">
      <div className={`mb-6 rounded-lg border ${isLocked ? "bg-muted/60 border-muted" : "border-primary/20" } px-4 py-3`}>
        <h2 className={`text-balance text-center text-xl font-bold sm:text-2xl ${isLocked ? "text-muted-foreground" : "text-secondary-foreground"
          }`}>
          {level.title}
        </h2>
        <p className="text-pretty text-center text-sm text-muted-foreground">
          {level.description}
        </p>
        {render_for === "admin" && (
          <div className="flex justify-center items-center mt-2.5 gap-x-2">
            <EditLevelDialog level={level} />
            <InsertPhaseDialog level_id={level.id} />
          </div>
        )}
      </div>

      {level.phases.map((phase, index) => {
        let prevCompleted = false;

        if (index > 0) {
          const prevPhase = level.phases[index - 1];
          const prevProgress = prevPhase?.UserPhaseProgress?.[0];
          prevCompleted = prevProgress?.completed ?? false;
        }

        const isPhaseAccessible = isAccessible && (index === 0 || prevCompleted);

        return (
          <PhaseCard
            key={index}
            phase={phase}
            render_for={render_for}
            isAccessible={isPhaseAccessible}
          />
        )
      })}
    </div>
  )
}

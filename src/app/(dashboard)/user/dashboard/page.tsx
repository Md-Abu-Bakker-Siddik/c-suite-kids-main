import { getLevelsWithPhasesAndQuestions } from "@/actions/queries"
import LevelCard from "@/components/cards/level-card"
import GlobalProgressBar from "@/components/global-progress-bar"
import { LevelWithRelations } from "@/types/level.types"

export default async function Page() {
  const levels = await getLevelsWithPhasesAndQuestions() as Array<LevelWithRelations>

  return (
    <>
      <GlobalProgressBar />
      <div className="grid gap-6 sm:gap-8 lg:grid-cols-3">
        {levels.map((level, index) => {
          const prevCompleted = levels[index - 1]?.UserLevelProgress[0]?.completed ?? false
          const isAccessible = index === 0 || prevCompleted
          return (
            <LevelCard
              key={index}
              level={level}
              render_for="user"
              isAccessible={isAccessible}
            />
          )
        })}
      </div>
    </>
  )
}

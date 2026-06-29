import { getLevelsWithPhasesAndQuestions } from "@/actions/queries"
import LevelCard from "@/components/cards/level-card"
import { LevelWithRelations } from "@/types/level.types"

export default async function Page() {
  const levels = await getLevelsWithPhasesAndQuestions() as Array<LevelWithRelations>
  return (
    <div className="grid gap-6 sm:gap-8 lg:grid-cols-3">
      {levels.map((level, index) => (
        <LevelCard key={index} level={level} render_for="admin" isAccessible/>
      ))}
    </div>
  )
}

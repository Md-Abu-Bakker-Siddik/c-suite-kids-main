import { 
  Level, 
  Phase, 
  UserLevelProgress, 
  UserPhaseProgress, 
  Question,
  AnswerOption,
  UserQuestionProgress
} from "@prisma/client"

export type QuestionWithRelations = Question & {
  options: AnswerOption[]
  userProgress: UserQuestionProgress[]
}

export type PhaseWithRelations = Phase & {
  questionCount: number
  UserPhaseProgress: UserPhaseProgress[]
  isAccessible?: boolean
}

export type PhaseWithQuestionsAndProgress = Phase & {
  questions: QuestionWithRelations[]
  UserPhaseProgress: UserPhaseProgress[]
}

export type LevelWithRelations = Level & {
  phases: PhaseWithRelations[]
  UserLevelProgress: UserLevelProgress[]
}

export type LevelCardProps = {
  level: LevelWithRelations
  render_for: "user" | "admin"
  isAccessible: boolean
}

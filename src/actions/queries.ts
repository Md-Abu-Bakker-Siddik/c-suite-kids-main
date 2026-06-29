"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { unstable_cache } from "next/cache"

// Step 1: Create a cached function that ONLY depends on static data
export const getLevelsWithPhasesAndQuestionsCached = unstable_cache(
  async (userId: string, isAdmin: boolean) => {
    if (isAdmin) {
      const levels = await prisma.level.findMany({
        orderBy: { order: "asc" as const },
        include: {
          UserLevelProgress: {
            where: { userId },
            select: { completed: true, completedAt: true },
          },
          phases: {
            orderBy: { order: "asc" as const },
            include: {
              UserPhaseProgress: {
                where: { userId },
                select: { completed: true, completedAt: true },
              },
              _count: {
                select: { questions: true }
              }
            },
          },
        },
      })

      // Transform to include questionCount and remove _count
      return levels.map(level => ({
        ...level,
        phases: level.phases.map(phase => {
          const { _count, ...phaseWithoutCount } = phase
          return {
            ...phaseWithoutCount,
            questionCount: _count.questions
          }
        })
      }))
    }

    const levels = await prisma.level.findMany({
      orderBy: { order: "asc" as const },
      include: {
        UserLevelProgress: {
          where: { userId },
          select: { completed: true, completedAt: true },
        },
        phases: {
          orderBy: { order: "asc" as const },
          include: {
            UserPhaseProgress: {
              where: { userId },
              select: { completed: true, completedAt: true },
            },
            _count: {
              select: { questions: true }
            }
          },
        },
      },
    })

    // Transform to include questionCount and remove _count
    return levels.map(level => ({
      ...level,
      phases: level.phases.map(phase => {
        const { _count, ...phaseWithoutCount } = phase
        return {
          ...phaseWithoutCount,
          questionCount: _count.questions
        }
      })
    }))
  },
  ["levels"],
  {
    tags: ["levels"],
  }
)

// Step 2: Call dynamic code outside the cache
export async function getLevelsWithPhasesAndQuestions() {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")
  return getLevelsWithPhasesAndQuestionsCached(session.user.id, session.user.role === "ADMIN")
}

// Get a single phase with its questions and options
export async function getPhaseWithQuestions(phaseId: string) {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")
  if (session.user.role !== "ADMIN") throw new Error("Unauthorized")

  return prisma.phase.findUnique({
    where: { id: phaseId },
    include: {
      questions: {
        orderBy: { order: "asc" },
        include: {
          options: true
        }
      }
    }
  })
}

export const getGlobalProgressCached = unstable_cache(
  async (userId: string) => {
    const totalQuestions = await prisma.question.count()

    if (totalQuestions === 0) return { progress: 0, total: 0, answered: 0 }

    const answeredQuestions = await prisma.userQuestionProgress.count({
      where: { userId, answered: true },
    })

    return {
      progress: Math.round((answeredQuestions / totalQuestions) * 100),
      total: totalQuestions,
      answered: answeredQuestions,
    }
  },
  ["global-progress"],
  {
    tags: ["global-progress"],
  }
)

export async function getGlobalProgress() {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")
  return getGlobalProgressCached(session.user.id)
}

export const getPhaseProgressCached = unstable_cache(
  async ({
    userId,
    phaseId,
  }: {
    userId: string
    phaseId: string
  }) => {
    const totalQuestions = await prisma.question.count({
      where: { phaseId },
    })

    if (totalQuestions === 0) return 0

    const answeredQuestions = await prisma.userQuestionProgress.count({
      where: {
        userId,
        question: {
          phaseId,
        },
        answered: true,
      },
    })

    return Math.round((answeredQuestions / totalQuestions) * 100)
  },
  ["phase-progress"],
  {
    tags: ["phase-progress"],
  }
)

export async function getPhaseProgress({ phaseId }: { phaseId: string }) {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")
  return getPhaseProgressCached({ userId: session.user.id, phaseId })
}

// Get a single phase with its questions, options and user progress
export async function getPhaseWithQuestionsAndProgress(phaseId: string) {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")

  return prisma.phase.findUnique({
    where: { id: phaseId },
    include: {
      questions: {
        orderBy: { order: "asc" },
        include: {
          options: true,
          userProgress: {
            where: { userId: session.user.id },
            select: { answered: true, correct: true, answeredAt: true }
          }
        }
      },
      UserPhaseProgress: {
        where: { userId: session.user.id },
        select: { completed: true, completedAt: true }
      }
    }
  })
}

// Get user progress for a specific phase
export async function getUserAnsweredQuestions(phaseId: string) {
  const session = await auth()
  if (!session?.user) return null

  try {
    // Get all answered questions for this phase
    const answeredQuestions = await prisma.userQuestionProgress.findMany({
      where: {
        userId: session.user.id,
        question: {
          phaseId: phaseId
        },
        answered: true
      },
      include: {
        question: true
      },
      orderBy: {
        question: {
          order: 'asc'
        }
      }
    })

    // Find the next unanswered question index
    if (answeredQuestions.length === 0) {
      return { nextQuestionIndex: 0 }
    }

    // Get all questions in the phase to determine the next index
    const allQuestions = await prisma.question.findMany({
      where: { phaseId },
      orderBy: { order: 'asc' }
    })

    // Find the highest order of answered questions
    const highestAnsweredOrder = Math.max(...answeredQuestions.map(q => q.question.order))

    // Find the index of the next question after the highest answered one
    const nextQuestionIndex = allQuestions.findIndex(q => q.order > highestAnsweredOrder)

    return {
      nextQuestionIndex: nextQuestionIndex >= 0 ? nextQuestionIndex : answeredQuestions.length
    }
  } catch (error) {
    console.error("Error getting user answered questions:", error)
    return { nextQuestionIndex: 0 }
  }
}
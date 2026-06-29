"use server";
import { adminActionClient, actionClient } from "@/lib/next-safe-action";
import { prisma } from "@/lib/prisma";
import { InsertPhaseFormSchema, InsertQuestionFormSchema, levelFormSchema } from "@/schema";
import { revalidatePath, revalidateTag } from "next/cache";
import z from "zod/v3";
import { auth } from "@/lib/auth";

const getLastOrder = async ({ levelId }: { levelId: string }) => {
  const result = await prisma.phase.aggregate({
    _max: {
      order: true,
    },
    where: {
      levelId,
    },
  })

  return result._max.order ?? 0
}

const getLastQuestionOrder = async ({ phaseId }: { phaseId: string }) => {
  const result = await prisma.question.aggregate({
    _max: {
      order: true,
    },
    where: {
      phaseId,
    },
  })

  return result._max.order ?? 0
}

export const updateLevelAction = adminActionClient
  .inputSchema(levelFormSchema.extend({
    id: z.string(),
  }))
  .action(async ({ parsedInput }) => {
    const { title, description, id } = parsedInput;

    await prisma.level.update({
      where: { id },
      data: { title, description },
    });

    await Promise.all([
      revalidateTag("levels"),
      revalidatePath("/admin/dashboard")
    ])
    return {
      success: true,
      message: "Level updated successfully",
    };
  });


export const upsertPhaseAction = adminActionClient
  .inputSchema(
    InsertPhaseFormSchema.extend({
      id: z.string().optional(),
      level_id: z.string(),
    })
  )
  .action(async ({ parsedInput }) => {
    const { id, level_id, title, duration, order } = parsedInput;

    try {
      // Determine target order
      let targetOrder: number;
      if (order !== undefined) {
        targetOrder = order;
      } else {
        // Default: append to end
        const lastOrder = await getLastOrder({ levelId: level_id });
        targetOrder = lastOrder + 1;
      }

      let phase;

      await prisma.$transaction(async (tx) => {
        if (id) {
          // UPDATE scenario
          const existingPhase = await tx.phase.findUnique({
            where: { id },
            select: { order: true },
          });

          if (!existingPhase) {
            throw new Error("Phase not found");
          }

          if (existingPhase.order !== targetOrder) {
            // Import reordering function
            const { reorderPhasesForUpdate } = await import("@/lib/phase-reordering");
            
            // Reorder other phases
            await reorderPhasesForUpdate(tx, {
              levelId: level_id,
              phaseId: id,
              oldOrder: existingPhase.order,
              newOrder: targetOrder,
            });
          }

          // Update the phase
          phase = await tx.phase.update({
            where: { id },
            data: { title, duration, order: targetOrder },
          });
        } else {
          // CREATE scenario
          // Import reordering function
          const { reorderPhasesForInsert } = await import("@/lib/phase-reordering");
          
          // Shift existing phases if needed
          await reorderPhasesForInsert(tx, {
            levelId: level_id,
            targetOrder,
          });

          // Create new phase
          phase = await tx.phase.create({
            data: {
              title,
              duration,
              order: targetOrder,
              levelId: level_id,
            },
          });
        }
      });

      await Promise.all([
        revalidateTag("levels"),
        revalidatePath("/admin/dashboard"),
      ]);

      return {
        success: true,
        phase,
        message: id ? "Phase updated successfully" : "Phase created successfully",
      };
    } catch (error) {
      console.error("upsertPhase error", error);
      return {
        success: false,
        message: "Failed to save phase. Please try again.",
      };
    }
  });

export const deletePhase = adminActionClient
  .inputSchema(
    z.object({
      id: z.string(),
    })
  )
  .action(async ({ parsedInput }) => {
    const { id } = parsedInput;

    try {
      await prisma.phase.delete({
        where: { id },
      });

      await Promise.all([
        revalidateTag("levels"),
        revalidatePath("/admin/dashboard")
      ]);

      return { success: true, message: "Phase deleted successfully" };
    } catch (error) {
      console.error("deletePhase error", error);
      return { success: false, message: "Failed to delete phase" };
    }
  });

export const createQuestionAction = adminActionClient
  .inputSchema(
    InsertQuestionFormSchema.extend({
      phase_id: z.string(),
      level_id: z.string(),
    })
  )
  .action(async ({ parsedInput }) => {
    const { question, options, phase_id, level_id } = parsedInput;
    
    try {
      const lastOrder = await getLastQuestionOrder({ phaseId: phase_id });
      const nextOrder = lastOrder + 1;

      const createdQuestion = await prisma.question.create({
        data: {
          question,
          order: nextOrder,
          phaseId: phase_id,
          levelId: level_id,
          options: {
            create: options.map(option => ({
              text: option.text,
              isCorrect: option.isCorrect,
            })),
          },
        },
        include: {
          options: true,
        },
      });

      await Promise.all([
        revalidateTag("levels"),
        revalidatePath("/admin/dashboard")
      ]);

      return { 
        success: true, 
        message: "Question created successfully",
        question: createdQuestion
      };
    } catch (error) {
      console.error("createQuestion error", error);
      return { success: false, message: "Failed to create question" };
    }
  });

export const deleteQuestionAction = adminActionClient
  .inputSchema(
    z.object({
      question_id: z.string(),
    })
  )
  .action(async ({ parsedInput }) => {
    const { question_id } = parsedInput;

    try {
      await prisma.question.delete({
        where: { id: question_id },
      });

      await Promise.all([
        revalidateTag("levels"),
        revalidatePath("/admin/dashboard"),
        revalidatePath("/admin/[phase_id]")
      ]);

      return { success: true, message: "Question deleted successfully" };
    } catch (error) {
      console.error("deleteQuestion error", error);
      return { success: false, message: "Failed to delete question" };
    }
  });

export const updateQuestionAction = adminActionClient
  .inputSchema(
    z.object({
      question_id: z.string(),
      question: z.string().min(1, "Question is required"),
      options: z.array(
        z.object({
          id: z.string().optional(),
          text: z.string().min(1, "Option text is required"),
          isCorrect: z.boolean(),
        })
      ).min(2, "At least 2 options are required"),
      phase_id: z.string(),
      level_id: z.string(),
    })
  )
  .action(async ({ parsedInput }) => {
    const { question_id, question, options, phase_id, level_id } = parsedInput;
    
    try {
      // Update the question
      await prisma.$transaction([
        // Update the question
        prisma.question.update({
          where: { id: question_id },
          data: {
            question,
            phaseId: phase_id,
            levelId: level_id,
          },
        }),
        
        // Delete options that are not in the updated list
        prisma.answerOption.deleteMany({
          where: {
            questionId: question_id,
            id: {
              notIn: options.filter(opt => opt.id).map(opt => opt.id as string)
            }
          }
        })
      ]);

      // Update or create options
      for (const option of options) {
        if (option.id) {
          // Update existing option
          await prisma.answerOption.update({
            where: { id: option.id },
            data: {
              text: option.text,
              isCorrect: option.isCorrect,
            },
          });
        } else {
          // Create new option
          await prisma.answerOption.create({
            data: {
              text: option.text,
              isCorrect: option.isCorrect,
              questionId: question_id,
            },
          });
        }
      }

      await Promise.all([
        revalidateTag("levels"),
        revalidatePath("/admin/dashboard"),
        revalidatePath(`/admin/${phase_id}`)
      ]);

      return { 
        success: true, 
        message: "Question updated successfully"
      };
    } catch (error) {
      console.error("updateQuestion error", error);
      return { success: false, message: "Failed to update question" };
    }
  });

export const createMultipleQuestionsAction = adminActionClient
  .inputSchema(
    z.object({
      questions: z.array(
        z.object({
          question: z.string().min(1, "Question is required"),
          options: z.array(
            z.object({
              text: z.string().min(1, "Option text is required"),
              isCorrect: z.boolean(),
            })
          ).min(2, "At least 2 options are required"),
        })
      ).min(1, "At least 1 question is required"),
      phase_id: z.string(),
      level_id: z.string(),
    })
  )
  .action(async ({ parsedInput }) => {
    const { questions, phase_id, level_id } = parsedInput;
    
    try {
      const lastOrder = await getLastQuestionOrder({ phaseId: phase_id });
      
      // Create all questions in a transaction
      const createdQuestions = await prisma.$transaction(
        questions.map((q, index) => {
          const nextOrder = lastOrder + index + 1;
          return prisma.question.create({
            data: {
              question: q.question,
              order: nextOrder,
              phaseId: phase_id,
              levelId: level_id,
              options: {
                create: q.options.map(option => ({
                  text: option.text,
                  isCorrect: option.isCorrect,
                })),
              },
            },
            include: {
              options: true,
            },
          });
        })
      );

      await Promise.all([
        revalidateTag("levels"),
        revalidatePath("/admin/dashboard")
      ]);

      return { 
        success: true, 
        message: `${questions.length} questions created successfully`,
        questions: createdQuestions
      };
    } catch (error) {
      console.error("createMultipleQuestions error", error);
      return { success: false, message: "Failed to create questions" };
    }
  });

// Save user answer for a question
export const saveUserAnswer = actionClient
  .inputSchema(
    z.object({
      questionId: z.string(),
      optionId: z.string(),
      isCorrect: z.boolean(),
    })
  )
  .action(async ({ parsedInput }) => {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");
    
    const { questionId, isCorrect } = parsedInput;
    
    try {
      // Update or create user question progress
      await prisma.userQuestionProgress.upsert({
        where: {
          userId_questionId: {
            userId: session.user.id,
            questionId,
          },
        },
        update: {
          answered: true,
          correct: isCorrect,
          answeredAt: new Date(),
        },
        create: {
          userId: session.user.id,
          questionId,
          answered: true,
          correct: isCorrect,
          answeredAt: new Date(),
        },
      });
      
      await Promise.all([
        revalidateTag("levels"),
        revalidateTag("global-progress"),
        revalidateTag("phase-progress"),
        revalidatePath("/user/[phase_id]"),
      ]);
      
      return { success: true };
    } catch (error) {
      console.error("saveUserAnswer error", error);
      return { success: false, error: "Failed to save answer" };
    }
  });

// Complete a phase
export const completePhase = actionClient
  .inputSchema(
    z.object({
      phaseId: z.string(),
      correctAnswers: z.number(),
      totalQuestions: z.number(),
    })
  )
  .action(async ({ parsedInput }) => {
    const session = await auth();
    if (!session?.user) throw new Error("Unauthorized");
    
    const { phaseId, correctAnswers, totalQuestions } = parsedInput;
    
    try {
      // Get the current phase to find its level
      const currentPhase = await prisma.phase.findUnique({
        where: { id: phaseId },
        include: { level: true }
      });
      
      if (!currentPhase) {
        throw new Error("Phase not found");
      }
      
      // Update or create user phase progress
      await prisma.userPhaseProgress.upsert({
        where: {
          userId_phaseId: {
            userId: session.user.id,
            phaseId,
          },
        },
        update: {
          completed: true,
          completedAt: new Date(),
        },
        create: {
          userId: session.user.id,
          phaseId,
          completed: true,
          completedAt: new Date(),
        },
      });
      
      // Check if this is the last phase in the level
      const phasesInLevel = await prisma.phase.findMany({
        where: { levelId: currentPhase.levelId },
        orderBy: { order: 'asc' }
      });
      
      const isLastPhase = phasesInLevel[phasesInLevel.length - 1].id === phaseId;
      
      if (isLastPhase) {
        // Check if all phases in the level are completed
        const completedPhases = await prisma.userPhaseProgress.findMany({
          where: {
            userId: session.user.id,
            phase: {
              levelId: currentPhase.levelId
            },
            completed: true
          }
        });
        
        // If all phases are completed, mark the level as completed
        if (completedPhases.length === phasesInLevel.length) {
          await prisma.userLevelProgress.upsert({
            where: {
              userId_levelId: {
                userId: session.user.id,
                levelId: currentPhase.levelId
              }
            },
            update: {
              completed: true,
              completedAt: new Date()
            },
            create: {
              userId: session.user.id,
              levelId: currentPhase.levelId,
              completed: true,
              completedAt: new Date()
            }
          });
        }
      }
      
      await Promise.all([
        revalidateTag("levels"),
        revalidateTag("global-progress"),
        revalidateTag("phase-progress"),
        revalidatePath("/user/[phase_id]"),
      ]);
      
      return { 
        success: true, 
        score: correctAnswers,
        total: totalQuestions,
        percentage: Math.round((correctAnswers / totalQuestions) * 100)
      };
    } catch (error) {
      console.error("completePhase error", error);
      return { success: false, error: "Failed to complete phase" };
    }
  });
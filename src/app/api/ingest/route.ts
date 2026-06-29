// app/api/seed/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { quizData } from '@/lib/quiz-data';

export async function GET() {
  try {
    console.log('Starting data ingestion...');

    for (const levelData of quizData) {
      const newLevel = await prisma.level.create({
        data: {
          order: levelData.order,
          title: levelData.title,
          description: levelData.description,
          phases: {
            create: {
              order: levelData.phase.order,
              title: levelData.phase.title,
              duration: levelData.phase.duration,
            },
          },
        },
        include: { phases: { select: { id: true } } },
      });

      const newLevelId = newLevel.id;
      const newPhaseId = newLevel.phases[0].id;

      console.log(`Created Level ${newLevel.order} (ID: ${newLevelId}) and Phase (ID: ${newPhaseId})`);

      // Create Questions + Options **sequentially**
      for (const q of levelData.phase.questions) {
        await prisma.question.create({
          data: {
            order: q.order,
            question: q.question,
            levelId: newLevelId,
            phaseId: newPhaseId,
            options: {
              create: q.options.map((opt) => ({
                text: opt.text,
                isCorrect: opt.isCorrect,
              })),
            },
          },
        });
      }

      console.log(`Ingested ${levelData.phase.questions.length} questions for Level ${newLevel.order}`);
    }

    console.log('Data ingestion complete!');

    return NextResponse.json({
      message: 'Data successfully ingested with relations!',
      levelsIngested: quizData.length,
    }, { status: 200 });

  } catch (error) {
    console.error('Data ingestion failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error during ingestion.';
    
    return NextResponse.json({
      message: 'Internal Server Error during ingestion. Check console for details.',
      error: errorMessage,
    }, { status: 500 });
  }
}

import { PrismaClient } from "@prisma/client";

/**
 * Type for Prisma transaction client
 */
type TransactionClient = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;

/**
 * Parameters for reordering phases during insertion
 */
interface ReorderForInsertParams {
  levelId: string;
  targetOrder: number;
}

/**
 * Parameters for reordering phases during update
 */
interface ReorderForUpdateParams {
  levelId: string;
  phaseId: string;
  oldOrder: number;
  newOrder: number;
}

/**
 * Reorders phases when inserting a new phase at a specific position.
 * Increments the order of all phases at or above the target position.
 * 
 * @param tx - Prisma transaction client
 * @param params - Reordering parameters
 */
export async function reorderPhasesForInsert(
  tx: TransactionClient,
  params: ReorderForInsertParams
): Promise<void> {
  const { levelId, targetOrder } = params;

  // Increment order of all phases at or above target position
  await tx.phase.updateMany({
    where: {
      levelId,
      order: {
        gte: targetOrder,
      },
    },
    data: {
      order: {
        increment: 1,
      },
    },
  });
}

/**
 * Reorders phases when updating an existing phase's position.
 * Handles both moving up (to higher order) and moving down (to lower order).
 * 
 * @param tx - Prisma transaction client
 * @param params - Reordering parameters
 */
export async function reorderPhasesForUpdate(
  tx: TransactionClient,
  params: ReorderForUpdateParams
): Promise<void> {
  const { levelId, phaseId, oldOrder, newOrder } = params;

  if (oldOrder === newOrder) {
    // No reordering needed
    return;
  }

  if (newOrder < oldOrder) {
    // Moving down (to lower order number, e.g., 5 → 2)
    // Increment phases between new and old positions
    await tx.phase.updateMany({
      where: {
        levelId,
        id: {
          not: phaseId,
        },
        order: {
          gte: newOrder,
          lt: oldOrder,
        },
      },
      data: {
        order: {
          increment: 1,
        },
      },
    });
  } else {
    // Moving up (to higher order number, e.g., 2 → 5)
    // Decrement phases between old and new positions
    await tx.phase.updateMany({
      where: {
        levelId,
        id: {
          not: phaseId,
        },
        order: {
          gt: oldOrder,
          lte: newOrder,
        },
      },
      data: {
        order: {
          decrement: 1,
        },
      },
    });
  }
}

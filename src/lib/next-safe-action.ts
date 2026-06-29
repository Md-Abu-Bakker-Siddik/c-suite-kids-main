import "server-only";
import { createSafeActionClient } from "next-safe-action";
import { auth } from "./auth";

export const actionClient = createSafeActionClient()

export const authActionClient = actionClient
    .use(async ({ next }) => {
        const session = await auth();
        if (!session?.user) throw new Error("Unauthorized");
        return next({
            ctx: {
                session: {
                    ...session,
                    user: session.user
                }
            },
        });
    });

export const adminActionClient = authActionClient
    .use(async ({ next, ctx }) => {
        if (ctx.session.user.role !== "ADMIN") throw new Error("Admin only action");
        return next({ ctx });
    })


export const userActionClient = authActionClient
    .use(async ({ next, ctx }) => {
        if (ctx.session.user.role !== "USER") throw new Error("User only action");
        return next({ ctx });
    })
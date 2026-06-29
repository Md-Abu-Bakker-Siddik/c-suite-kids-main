import { HelpCircle, Lock, Timer } from "lucide-react"
import { cn } from "@/lib/utils"
import InsertPhaseDialog from "../dialogs/insert-phase-dialog"
import InsertQuestionDialog from "../dialogs/insert-question-dialog"
import DeletePhase from "../delete-phase"
import Link from "next/link"
import { PhaseWithRelations } from "@/types/level.types"
import { Button } from "../ui/button"
import { getPhaseProgress } from "@/actions/queries"
import ProgressBar from "../progress-bar"


export async function PhaseCard({
    render_for,
    phase,
    isAccessible
}: {
    render_for: "admin" | "user"
    phase: PhaseWithRelations
    isAccessible: boolean
}) {
    const phaseProgress = await getPhaseProgress({ phaseId: phase.id })
    const isLocked = !isAccessible
    

    if (render_for === "user") return (
        <div
            className={cn(
                "rounded-xl border bg-card p-5 shadow-sm transition-all",
                isLocked ? "bg-muted/50 cursor-not-allowed" : "hover:shadow-md",
            )}
        >
            <div className="mb-4 flex justify-start items-center gap-3">
                <div
                    className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-bold",
                        isLocked ? "bg-muted text-muted-foreground" : "bg-secondary text-secondary-foreground",
                    )}
                >
                    {isLocked ? <Lock className="h-5 w-5" /> : phase.order}
                </div>
                <div className="min-w-0 flex-1 pt-1">
                    <h3
                        className={cn(
                            "text-balance text-lg font-bold leading-tight",
                            isLocked ? "text-muted-foreground" : "text-card-foreground",
                        )}
                    >
                        {phase.title}
                    </h3>
                </div>
            </div>

            <div className="mb-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                    <span className={cn("font-medium", isLocked ? "text-muted-foreground" : "text-foreground")}>Progress</span>
                    <span className={cn("font-bold", isLocked ? "text-muted-foreground" : "text-primary")}>{phaseProgress}%</span>
                </div>
                <ProgressBar showCount={false} value={phaseProgress} />
            </div>

            {/* Stats */}
            <div className="flex justify-center items-center gap-x-1.5 w-full">
                <div className="text-center p-2 rounded-lg bg-muted/50 w-1/2">
                    <div className="flex items-center justify-center mb-1">
                        <HelpCircle className={cn("h-4 w-4", isLocked ? "text-muted-foreground/50" : "text-primary")} />
                    </div>
                    <div className={cn("text-sm font-bold", isLocked ? "text-muted-foreground" : "text-card-foreground")}>{phase.questionCount}</div>
                    <div className="text-xs text-muted-foreground">Questions</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-muted/50 w-1/2">
                    <div className="flex items-center justify-center mb-1">
                        <Timer className={cn("h-4 w-4", isLocked ? "text-muted-foreground/50" : "text-primary")} />
                    </div>
                    <div className={cn("text-sm font-bold", isLocked ? "text-muted-foreground" : "text-card-foreground")}>
                        {(phase.duration / 60) * phase.questionCount}
                    </div>
                    <div className="text-xs text-muted-foreground">Minutes</div>
                </div>
            </div>
            <div className="mt-3.5">
                {isLocked ? (
                    <div className="text-center">
                        <Button disabled className="w-full bg-muted text-muted-foreground hover:bg-muted">
                            <Lock className="mr-2 h-4 w-4" />
                            Locked
                        </Button>
                        {/* {unlockMessage && <p className="mt-2 text-xs text-muted-foreground">{unlockMessage}</p>} */}
                    </div>
                ) : (
                    <Link href={`/user/${phase.id}`}>
                        <Button className="w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90">
                            {!isLocked ? "Continue" : 10 > 0 ? "Continue" : "Start Level"}
                        </Button>
                    </Link>
                )}
            </div>
        </div>
    )

    if (render_for === "admin") return (
        <div className={"rounded-xl border bg-card p-5 shadow-sm transition-all hover:shadow-md"}>
            <div className="mb-4 flex items-center gap-3">
                <div className={"flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-bold bg-secondary text-secondary-foreground"}>
                    {phase.order}
                </div>
                <div className="min-w-0 flex-1 pt-1">
                    <Link href={`/admin/${phase.id}`}>
                        <h3 className={"text-balance text-lg font-bold leading-tight text-card-foreground hover:underline inline"}>
                            {phase.title}
                        </h3>
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="flex justify-center items-center gap-x-1.5 w-full">
                <div className="text-center p-2 rounded-lg bg-muted/50 w-1/2">
                    <div className="flex items-center justify-center mb-1">
                        <HelpCircle className="h-4 w-4 text-primary" />
                    </div>
                    <div className="text-sm font-medium text-foreground">{phase.questionCount}</div>
                    <div className="text-xs text-muted-foreground">Questions</div>
                </div>
                <div className="text-center p-2 rounded-lg bg-muted/50 w-1/2">
                    <div className="flex items-center justify-center mb-1">
                        <Timer className="h-4 w-4 text-primary" />
                    </div>
                    <div className="text-sm font-medium text-foreground">
                        {(phase.duration / 60) * phase.questionCount}
                    </div>
                    <div className="text-xs text-muted-foreground">Minutes</div>
                </div>
            </div>
            <div className="flex justify-center items-center mt-3.5 gap-x-2.5">
                <InsertPhaseDialog
                    level_id={phase.levelId}
                    selectedPhase={phase}
                />

                {/* Add Questions */}
                <InsertQuestionDialog
                    phase_id={phase.id}
                    level_id={phase.levelId}
                />

                {/* Delete Phase */}
                <DeletePhase phase={phase} />
            </div>
        </div>
    )
}

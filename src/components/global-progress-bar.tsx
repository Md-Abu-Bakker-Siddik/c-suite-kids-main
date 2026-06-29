import { getGlobalProgress } from "@/actions/queries";
import ProgressBar from "./progress-bar";

export default async function GlobalProgressBar() {
    const progress = await getGlobalProgress()
    return (
        <div className="mb-8 rounded-lg border border-primary/20 bg-card p-6 sm:p-6 space-y-2.5">
            <div className="flex items-center justify-between">
                <h2 className="text-md font-semibold text-foreground sm:text-lg">Overall Progress</h2>
                <span className="text-lg font-bold text-primary sm:text-xl">{progress.progress}%</span>
            </div>

            <ProgressBar showCount={false} value={progress.progress} />
        </div>
    )
}

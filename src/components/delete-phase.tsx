"use client"
import { Trash2 } from "lucide-react"
import { ConfirmDialog } from "./dialogs/pop-confirm"
import { deletePhase } from "@/actions/mutations"
import { Button } from "./ui/button"
import { toast } from "sonner"
import { PhaseWithRelations } from "@/types/level.types"

export default function DeletePhase({
    phase
}: {
    phase: PhaseWithRelations
}) {
    const handleDelete = async () => {
        try {
            const result = await deletePhase({ id: phase.id });
            if (result.data?.success) {
                toast.success(`Phase "${phase.title}" deleted successfully!`);
                return true;
            } else {
                throw new Error(result.data?.message || "Failed to delete phase");
            }
        } catch (error) {
            console.error("Delete phase error:", error);
            toast.error(error instanceof Error ? error.message : "Failed to delete phase");
            return false;
        }
    };

    return (
        <ConfirmDialog
            trigger={
                <Button
                    variant="destructive"
                    // className="hover:bg-red-600 hover:text-white w-full md:w-full"
                    size="icon-sm"
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
                    // <span className="ml-2">Delete Phase</span>
            }
            title={`Delete ${phase.title}?`}
            description={
                phase.questionCount > 0
                    ? `This will also delete ${phase.questionCount} associated question(s). This action cannot be undone.`
                    : "This action cannot be undone."
            }
            confirmText="Delete"
            variant="destructive"
            loadingText="Deleting..."
            successText="Phase deleted successfully!"
            errorText="Failed to delete phase"
            onConfirm={handleDelete}
        />
    )
}
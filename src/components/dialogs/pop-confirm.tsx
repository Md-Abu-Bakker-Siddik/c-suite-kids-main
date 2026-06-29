"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
// import { toast } from "sonner"
// import { useRouter } from "next/navigation"

type AsyncFn<T> = () => Promise<T>

type ConfirmDialogProps<T> = {
    trigger?: React.ReactNode
    tooltip?: string // new tooltip prop
    title?: string
    description?: string
    confirmText?: string
    cancelText?: string
    variant?: "default" | "destructive" | "outline"
    loadingText?: string
    successText?: string
    errorText?: string
    onConfirm: AsyncFn<T>
    autoCloseOnSuccess?: boolean
}

export function ConfirmDialog<T>({
    trigger,
    tooltip,
    title = "Are you sure?",
    description = "This action cannot be undone.",
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "default",
    loadingText = "Processing...",
    // successText = "Done!",
    // errorText = "Something went wrong",
    onConfirm,
}: ConfirmDialogProps<T>) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleConfirm = async () => {
        setLoading(true)
        try {
            await onConfirm()
        } catch (error) {
            console.error("ConfirmDialog onConfirm error:", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => !loading && setOpen(value)}
        >
            {trigger && tooltip ? (
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <DialogTrigger asChild>{trigger}</DialogTrigger>
                        </TooltipTrigger>
                        <TooltipContent>
                            {tooltip}
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            ) : (
                trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>
            )}
            <DialogContent onClick={(e) => e.stopPropagation()}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        {description}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => setOpen(false)}
                        disabled={loading}
                    >
                        {cancelText}
                    </Button>
                    <Button
                        variant={variant}
                        onClick={handleConfirm}
                        disabled={loading}
                    >
                        {loading ? loadingText : confirmText}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

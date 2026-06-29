"use client"
import { useState } from "react"
import { Button } from "../ui/button"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "../ui/dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "../ui/form"
import { Input } from "../ui/input"
import { useForm } from "react-hook-form"
import { InsertPhaseFormSchema, InsertPhaseFormValues } from "@/schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { Phase } from "@prisma/client"
import { PenBoxIcon, PlusSquare } from "lucide-react"
import { toast } from "sonner"
import { upsertPhaseAction } from "@/actions/mutations"
import { useAction } from "next-safe-action/hooks"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip"

interface InsertPhaseDialogProps {
    level_id: string
    selectedPhase?: Phase
    dialogController?: [boolean, (n: boolean) => void]
}

export default function InsertPhaseDialog({
    level_id,
    selectedPhase,
}: InsertPhaseDialogProps) {
    const [open, setOpen] = useState(false);
    const { executeAsync, isExecuting } = useAction(upsertPhaseAction);

    const form = useForm<InsertPhaseFormValues>({
        resolver: zodResolver(InsertPhaseFormSchema),
        defaultValues: {
            title: selectedPhase?.title ?? "",
            duration: selectedPhase?.duration ?? 60,
            order: selectedPhase?.order,
        },
    })

    async function onSubmit(values: InsertPhaseFormValues) {
        const toastId = toast.loading(selectedPhase ? "Updating phase..." : "Creating phase...");

        try {
            const result = await executeAsync({
                ...values,
                id: selectedPhase?.id,
                level_id,
            });

            if (!result) {
                toast.error("No response from server", { id: toastId });
                return;
            }

            if (result.serverError) {
                toast.error("Something went wrong. Please try again.", { id: toastId });
                return;
            }

            if (result.data?.success) {
                toast.success(selectedPhase ? "Phase updated successfully" : "Phase created successfully", { id: toastId });
                form.reset()
                setOpen(false)
            } else {
                toast.error("Failed to save phase", { id: toastId });
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error(error);
            toast.error(error?.message || "Something went wrong", { id: toastId });
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(newOpen) => {
                if (isExecuting && !newOpen) return;
                if (!newOpen) form.reset();
                setOpen(newOpen);
            }}
        >
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <DialogTrigger asChild>
                            {selectedPhase ?
                                <Button
                                    variant="default"
                                    size={"icon-sm"}
                                // className="hover:bg-white border border-primary hover:text-primary w-full md:w-full"
                                >
                                    <PenBoxIcon className="w-4 h-4" />
                                </Button>
                                // Edit Phase
                                :
                                <Button
                                    variant="outline"
                                    size="icon-sm"
                                    className="hover:bg-gray-400 hover:text-white"
                                    onClick={() => setOpen(true)}
                                >
                                    <PlusSquare />
                                </Button>
                            }
                        </DialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                        {selectedPhase ? "Update Phase" : "Create Phase"}
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
            <DialogContent onClick={(e) => e.stopPropagation()}>
                <DialogHeader>
                    <DialogTitle>
                        {selectedPhase ? "Edit Phase" : "Add New Phase"}
                    </DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Title</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Enter title"
                                            {...field}
                                            disabled={isExecuting}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="duration"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Duration (seconds)</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            placeholder="Enter duration"
                                            value={field.value ?? ""}
                                            onChange={(e) => field.onChange(Number(e.target.value))}
                                            disabled={isExecuting}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="order"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Order Position</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            placeholder="Leave empty to add at end"
                                            value={field.value ?? ""}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                field.onChange(value === "" ? undefined : Number(value));
                                            }}
                                            disabled={isExecuting}
                                            min={1}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                    <p className="text-xs text-muted-foreground">
                                        {selectedPhase 
                                            ? "Change to reorder this phase. Other phases will adjust automatically."
                                            : "Specify position (1, 2, 3...). Existing phases will shift if needed."}
                                    </p>
                                </FormItem>
                            )}
                        />

                        <DialogFooter>
                            <Button type="submit" disabled={isExecuting}>
                                {isExecuting ? (selectedPhase ? "Updating..." : "Creating...") : (selectedPhase ? "Update" : "Create")}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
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
import { useForm, useFieldArray } from "react-hook-form"
import { InsertQuestionFormValues, InsertQuestionFormSchema } from "@/schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { PlusSquare, Trash2, Plus } from "lucide-react"
import { toast } from "sonner"
import { createQuestionAction } from "@/actions/mutations"
import { useAction } from "next-safe-action/hooks"
import { Checkbox } from "../ui/checkbox"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"

interface InsertQuestionDialogProps {
    phase_id: string
    level_id: string
}

export default function InsertQuestionDialog({
    phase_id,
    level_id,
}: InsertQuestionDialogProps) {
    const [open, setOpen] = useState(false);
    const { executeAsync, isExecuting } = useAction(createQuestionAction);

    const form = useForm<InsertQuestionFormValues>({
        resolver: zodResolver(InsertQuestionFormSchema),
        defaultValues: {
            question: "",
            options: [
                { text: "", isCorrect: true },
                { text: "", isCorrect: false },
            ],
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "options",
    });

    async function onSubmit(values: InsertQuestionFormValues) {
        // Ensure at least one option is marked as correct
        const hasCorrectOption = values.options.some(option => option.isCorrect);
        if (!hasCorrectOption) {
            toast.error("At least one option must be marked as correct");
            return;
        }

        const toastId = toast.loading("Creating question...");

        try {
            const result = await executeAsync({
                ...values,
                phase_id,
                level_id,
            });

            if (!result) {
                toast.error("No response from server", { id: toastId });
                return;
            }

            if (result.serverError) {
                toast.error(result.serverError || "Something went wrong. Please try again.", { id: toastId });
                return;
            }

            if (result.validationErrors) {
                toast.error("Validation failed. Please check your inputs.", { id: toastId });
                return;
            }

            if (result.data?.success) {
                toast.success(result.data.message || "Question created successfully", { id: toastId });
                form.reset();
                setOpen(false);
            } else {
                toast.error(result.data?.message || "Failed to create question", { id: toastId });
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
                if (!newOpen) {
                    form.reset({
                        question: "",
                        options: [
                            { text: "", isCorrect: true },
                            { text: "", isCorrect: false },
                        ],
                    });
                }
                setOpen(newOpen);
            }}
        >
            <Tooltip>
                <TooltipTrigger asChild>
                    <DialogTrigger asChild>
                        <Button
                            size={"icon-sm"}
                            variant="default"
                        // className="hover:bg-white border border-primary hover:text-primary w-full md:w-full"
                        >
                            <PlusSquare className="w-4 h-4" />
                            {/* Add Questions */}
                        </Button>
                    </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent>
                    {"Create Question"}
                </TooltipContent>
            </Tooltip>
            <DialogContent className="w-[95vw] max-w-full sm:max-w-[90vw] md:max-w-[75vw] lg:max-w-[60vw] xl:max-w-[50vw]" onClick={(e) => e.stopPropagation()}>
                <DialogHeader>
                    <DialogTitle>
                        Add New Question
                    </DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="question"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Question</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Enter question"
                                            {...field}
                                            disabled={isExecuting}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <FormLabel>Answer Options</FormLabel>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => append({ text: "", isCorrect: false })}
                                    disabled={isExecuting || fields.length >= 6}
                                >
                                    <Plus className="h-4 w-4 mr-1" /> Add Option
                                </Button>
                            </div>

                            {fields.map((field, index) => (
                                <div key={field.id} className="flex items-center gap-2">
                                    <FormField
                                        control={form.control}
                                        name={`options.${index}.isCorrect`}
                                        render={({ field }) => (
                                            <FormItem className="flex items-center space-x-2 space-y-0">
                                                <FormControl>
                                                    <Checkbox
                                                        checked={field.value}
                                                        onCheckedChange={(checked) => {
                                                            if (checked) {
                                                                // Set all options to false first
                                                                form.setValue(
                                                                    'options',
                                                                    form.getValues('options').map((opt, i) => ({
                                                                        ...opt,
                                                                        isCorrect: i === index
                                                                    }))
                                                                );
                                                            } else {
                                                                // Don't allow unchecking the only correct option
                                                                const currentValues = form.getValues('options');
                                                                const correctCount = currentValues.filter(opt => opt.isCorrect).length;
                                                                if (correctCount > 1) {
                                                                    field.onChange(checked);
                                                                }
                                                            }
                                                        }}
                                                        disabled={isExecuting}
                                                    />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name={`options.${index}.text`}
                                        render={({ field }) => (
                                            <FormItem className="flex-1">
                                                <FormControl>
                                                    <Input
                                                        placeholder={`Option ${index + 1}`}
                                                        {...field}
                                                        disabled={isExecuting}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    {fields.length > 2 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => remove(index)}
                                            disabled={isExecuting}
                                        >
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>

                        <DialogFooter>
                            <Button type="submit" disabled={isExecuting}>
                                {isExecuting ? "Creating question..." : "Create Question"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
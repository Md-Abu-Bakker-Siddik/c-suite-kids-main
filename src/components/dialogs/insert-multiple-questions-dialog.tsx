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
import { MultipleQuestionsFormValues, MultipleQuestionsFormSchema } from "@/schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { Trash2, Plus, FileText } from "lucide-react"
import { toast } from "sonner"
import { createMultipleQuestionsAction } from "@/actions/mutations"
import { useAction } from "next-safe-action/hooks"
import { Checkbox } from "../ui/checkbox"
import { Card, CardContent } from "../ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"

interface InsertMultipleQuestionsDialogProps {
    phase_id: string
    level_id: string
}

export default function InsertMultipleQuestionsDialog({
    phase_id,
    level_id,
}: InsertMultipleQuestionsDialogProps) {
    const [open, setOpen] = useState(false);
    const { executeAsync, isExecuting } = useAction(createMultipleQuestionsAction);

    const form = useForm<MultipleQuestionsFormValues>({
        resolver: zodResolver(MultipleQuestionsFormSchema),
        defaultValues: {
            questions: [
                {
                    question: "",
                    options: [
                        { text: "", isCorrect: true },
                        { text: "", isCorrect: false },
                    ],
                }
            ],
        },
    });

    const { fields: questionFields, append: appendQuestion, remove: removeQuestion } = useFieldArray({
        control: form.control,
        name: "questions",
    });

    async function onSubmit(values: MultipleQuestionsFormValues) {
        // Validate that each question has at least one correct option
        const invalidQuestions = values.questions.filter(q =>
            !q.options.some(option => option.isCorrect)
        );

        if (invalidQuestions.length > 0) {
            toast.error(`Question ${values.questions.indexOf(invalidQuestions[0]) + 1} must have at least one correct option`);
            return;
        }

        const toastId = toast.loading("Creating questions...");

        try {
            const result = await executeAsync({
                questions: values.questions,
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
                toast.success(result.data.message || "Questions created successfully", { id: toastId });
                form.reset({
                    questions: [
                        {
                            question: "",
                            options: [
                                { text: "", isCorrect: true },
                                { text: "", isCorrect: false },
                            ],
                        }
                    ],
                });
                setOpen(false);
            } else {
                toast.error(result.data?.message || "Failed to create questions", { id: toastId });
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
                        questions: [
                            {
                                question: "",
                                options: [
                                    { text: "", isCorrect: true },
                                    { text: "", isCorrect: false },
                                ],
                            }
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
                            variant="outline"
                        // className="hover:bg-white border border-primary hover:text-primary w-full md:w-full mt-2"
                        >
                            <FileText className="w-4 h-4" />
                            {/* Add Multiple Questions */}
                        </Button>
                    </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent>
                    {"Insert more then one Questions at a time"}
                </TooltipContent>
            </Tooltip>
            <DialogContent className="w-[95vw] max-w-full sm:max-w-[90vw] md:max-w-[80vw] lg:max-w-[70vw] xl:max-w-[60vw]" onClick={(e) => e.stopPropagation()}>
                <DialogHeader>
                    <DialogTitle>
                        Add Multiple Questions
                    </DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium">Questions</h3>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => appendQuestion({
                                    question: "",
                                    options: [
                                        { text: "", isCorrect: true },
                                        { text: "", isCorrect: false },
                                    ],
                                })}
                                disabled={isExecuting}
                            >
                                <Plus className="h-4 w-4 mr-1" /> Add Question
                            </Button>
                        </div>

                        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                            <Accordion type="multiple" className="w-full">
                                {questionFields.map((questionField, questionIndex) => (
                                    <AccordionItem key={questionField.id} value={`question-${questionIndex}`}>
                                        <AccordionTrigger className="hover:no-underline">
                                            <div className="flex justify-between items-center w-full pr-4">
                                                <span className="text-sm font-medium">
                                                    Question {questionIndex + 1}: {form.watch(`questions.${questionIndex}.question`) || "New Question"}
                                                </span>
                                                {questionFields.length > 1 && (
                                                    <div
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            removeQuestion(questionIndex);
                                                        }}
                                                        className={`inline-flex items-center justify-center h-8 w-8 rounded-md p-0 text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${isExecuting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                                        aria-label="Remove question"
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </div>
                                                )}
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <Card className="border-0 shadow-none p-0">
                                                <CardContent className="p-4">
                                                    <FormField
                                                        control={form.control}
                                                        name={`questions.${questionIndex}.question`}
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Question Text</FormLabel>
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

                                                    <div className="space-y-4 mt-4">
                                                        <div className="flex justify-between items-center">
                                                            <FormLabel>Answer Options</FormLabel>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => {
                                                                    const optionsArray = form.getValues(`questions.${questionIndex}.options`);
                                                                    form.setValue(`questions.${questionIndex}.options`, [
                                                                        ...optionsArray,
                                                                        { text: "", isCorrect: false }
                                                                    ]);
                                                                }}
                                                                disabled={isExecuting || form.watch(`questions.${questionIndex}.options`).length >= 6}
                                                            >
                                                                <Plus className="h-4 w-4 mr-1" /> Add Option
                                                            </Button>
                                                        </div>

                                                        {form.watch(`questions.${questionIndex}.options`).map((_, optionIndex) => (
                                                            <div key={optionIndex} className="flex items-center gap-2">
                                                                <FormField
                                                                    control={form.control}
                                                                    name={`questions.${questionIndex}.options.${optionIndex}.isCorrect`}
                                                                    render={({ field }) => (
                                                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                                                            <FormControl>
                                                                                <Checkbox
                                                                                    checked={field.value}
                                                                                    onCheckedChange={(checked) => {
                                                                                        if (checked) {
                                                                                            // Set all options in this question to false first
                                                                                            const currentOptions = form.getValues(`questions.${questionIndex}.options`);
                                                                                            form.setValue(
                                                                                                `questions.${questionIndex}.options`,
                                                                                                currentOptions.map((opt, i) => ({
                                                                                                    ...opt,
                                                                                                    isCorrect: i === optionIndex
                                                                                                }))
                                                                                            );
                                                                                        } else {
                                                                                            // Don't allow unchecking the only correct option
                                                                                            const currentOptions = form.getValues(`questions.${questionIndex}.options`);
                                                                                            const correctCount = currentOptions.filter(opt => opt.isCorrect).length;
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
                                                                    name={`questions.${questionIndex}.options.${optionIndex}.text`}
                                                                    render={({ field }) => (
                                                                        <FormItem className="flex-1">
                                                                            <FormControl>
                                                                                <Input
                                                                                    placeholder={`Option ${optionIndex + 1}`}
                                                                                    {...field}
                                                                                    disabled={isExecuting}
                                                                                />
                                                                            </FormControl>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )}
                                                                />
                                                                {form.watch(`questions.${questionIndex}.options`).length > 2 && (
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => {
                                                                            const optionsArray = form.getValues(`questions.${questionIndex}.options`);
                                                                            optionsArray.splice(optionIndex, 1);
                                                                            form.setValue(`questions.${questionIndex}.options`, optionsArray);
                                                                        }}
                                                                        disabled={isExecuting}
                                                                    >
                                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>

                        <DialogFooter>
                            <Button type="submit" disabled={isExecuting}>
                                {isExecuting ? "Creating questions..." : "Create Questions"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
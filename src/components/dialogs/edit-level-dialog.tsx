"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "../ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "../ui/form";
import { useForm } from "react-hook-form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { Level } from "@prisma/client";
import { levelFormSchema, levelFormValues } from "@/schema";
import { PenBoxIcon } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { updateLevelAction } from "@/actions/mutations";
import { useState } from "react";

export default function EditLevelDialog({ level }: { level: Level }) {
    const [open, setOpen] = useState(false);
    const form = useForm<levelFormValues>({
        resolver: zodResolver(levelFormSchema),
        defaultValues: {
            title: level.title,
            description: level.description,
        },
        mode: "onSubmit",
    });

    // Use server action
    const { executeAsync, isExecuting } = useAction(updateLevelAction);

    const onSubmit = async (values: levelFormValues) => {
        const toastId = toast.loading("Saving changes...");

        try {
            const result = await executeAsync({ ...values, id: level.id });

            if (!result) {
                toast.error("No response from server", { id: toastId });
                return;
            }

            if (result.serverError) {
                toast.error("Something went wrong. Please try again.", { id: toastId });
                return;
            }

            if (result.data?.success) {
                toast.success("Level updated successfully", { id: toastId });
                form.reset()
                setOpen(false)
            } else {
                toast.error(result.data?.message || "Failed to update level", { id: toastId });
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error(error);
            toast.error(error?.message || "Something went wrong", { id: toastId });
        }
    };

    return (
        <Dialog open={open} onOpenChange={(newOpen) => {
            // Prevent closing while executing
            if (isExecuting && !newOpen) return;
            setOpen(newOpen);
        }}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="icon-sm"
                    className="hover:bg-gray-400 hover:text-white"
                    onClick={() => setOpen(true)}
                >
                    <PenBoxIcon />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Level</DialogTitle>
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
                                        <Input {...field} disabled={isExecuting} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Input {...field} disabled={isExecuting} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter>
                            <Button type="submit" disabled={isExecuting}>
                                {isExecuting ? "Saving..." : "Save Changes"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

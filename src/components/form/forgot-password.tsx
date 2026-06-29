"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ForgotPasswordFormValues, forgotPasswordSchema } from "@/schema";

import { requestPasswordReset } from "@/actions/auth";
import { useRouter } from "next/navigation";

export default function ForgotPasswordForm() {
    const router = useRouter();
    const requestForm = useForm<ForgotPasswordFormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: "" },
    });


    const { executeAsync: executeRequest, isExecuting: isRequesting } = useAction(requestPasswordReset);

    const onRequestSubmit = async (values: ForgotPasswordFormValues) => {
        const toastId = toast.loading("Sending reset link...");

        const result = await executeRequest(values);

        if (!result) {
            toast.error("No response from server", { id: toastId });
            return;
        }

        if (result.validationErrors) {
            Object.entries(result.validationErrors).forEach(([field, errors]) => {
                if (errors && typeof errors === 'object' && '_errors' in errors) {
                    const errorMessages = errors._errors as string[];
                    if (errorMessages && errorMessages.length > 0) {
                        requestForm.setError(field as keyof ForgotPasswordFormValues, {
                            type: "server",
                            message: errorMessages[0],
                        });
                    }
                }
            });
            toast.error("Please fix the errors in the form", { id: toastId });
            return;
        }

        if (result.serverError) {
            toast.error("Something went wrong. Please try again.", { id: toastId });
            return;
        }

        if (result.data?.success) {
            toast.success(result.data.message, { id: toastId });
            router.push(`/email-sent/${result.data.token}`);
            return;
        }

        toast.error("An unexpected error occurred", { id: toastId });
    };


    return (
        <Form {...requestForm}>
            <form onSubmit={requestForm.handleSubmit(onRequestSubmit)} className="space-y-6">

                {/* Email */}
                <FormField
                    control={requestForm.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input
                                    type="email"
                                    placeholder="m@example.com"
                                    disabled={isRequesting}
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Submit */}
                <CardFooter className="flex-col gap-2 mt-6 p-0">
                    <Button type="submit" className="w-full" disabled={isRequesting}>
                        {isRequesting ? (
                            <div className="flex items-center justify-center gap-2">
                                <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                                Sending...
                            </div>
                        ) : (
                            "Send Reset Link"
                        )}
                    </Button>

                    <p className="text-sm text-center text-muted-foreground">
                        Remember your password?{" "}
                        <Link
                            href="/sign-in"
                            className={`font-medium text-primary hover:underline ${
                                isRequesting ? "pointer-events-none opacity-50" : ""
                            }`}
                        >
                            Sign in
                        </Link>
                    </p>
                </CardFooter>
            </form>
        </Form>
    );
}

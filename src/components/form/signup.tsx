"use client";

import { useState } from "react";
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
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { SignupFormValues, signupSchema } from "@/schema";
import { createUser } from "@/actions/auth";
import { useRouter } from "next/navigation";

export default function SignupForm() {
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();

    const form = useForm<SignupFormValues>({
        resolver: zodResolver(signupSchema),
        defaultValues: { name: "", email: "", password: "" },
    });

    const { executeAsync, isExecuting } = useAction(createUser);

    const onSubmit = async (values: SignupFormValues) => {
        const toastId = toast.loading("Creating account...");

        const result = await executeAsync(values);

        if (!result) {
            toast.error("No response from server", { id: toastId });
            return;
        }

        // Handle validation errors (from returnValidationErrors)
        if (result.validationErrors) {
            Object.entries(result.validationErrors).forEach(([field, errors]) => {
                if (errors && typeof errors === 'object' && '_errors' in errors) {
                    const errorMessages = errors._errors as string[];
                    if (errorMessages && errorMessages.length > 0) {
                        form.setError(field as keyof SignupFormValues, {
                            type: "server",
                            message: errorMessages[0],
                        });
                    }
                }
            });
            toast.error("Please fix the errors in the form", { id: toastId });
            return;
        }

        // Handle server errors
        if (result.serverError) {
            toast.error("Something went wrong. Please try again.", { id: toastId });
            return;
        }

        // Handle success
        if (result.data?.success) {
            toast.success(result.data.message, { id: toastId });
            router.push(`/email-sent/${result.data.token}`);
            return;
        }

        // Handle failure response (when success is false)
        if (result.data && !result.data.success) {
            toast.error(result.data.message || "An error occurred", { id: toastId });
            return;
        }

        toast.error("An unexpected error occurred", { id: toastId });
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Name */}
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                                <Input 
                                    placeholder="Your name" 
                                    disabled={isExecuting} 
                                    {...field} 
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Email */}
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input
                                    type="email"
                                    placeholder="m@example.com"
                                    disabled={isExecuting}
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Password */}
                <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="password"
                                        disabled={isExecuting}
                                        {...field}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="cursor-pointer absolute right-2 top-0 bottom-0 flex items-center text-sm text-muted-foreground hover:text-foreground"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Submit */}
                <CardFooter className="flex-col gap-2 mt-6 p-0">
                    <Button type="submit" className="w-full" disabled={isExecuting}>
                        {isExecuting ? (
                            <div className="flex items-center justify-center gap-2">
                                <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                                Creating...
                            </div>
                        ) : (
                            "Sign Up"
                        )}
                    </Button>

                    <p className="text-sm text-center text-muted-foreground">
                        Already have an account?{" "}
                        <Link
                            href="/sign-in"
                            className={`font-medium text-primary hover:underline ${
                                isExecuting ? "pointer-events-none opacity-50" : ""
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
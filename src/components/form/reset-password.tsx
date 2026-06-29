"use client"
import { resetPassword } from "@/actions/auth";
import { ResetPasswordFormValues, resetPasswordSchema } from "@/schema";
import { useAction } from "next-safe-action/hooks";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { CardFooter } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import Link from "next/link";

export default function ResetForm({ token }:{ token: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  
  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: token || "", password: "" },
  });

  const { executeAsync: executeReset, isExecuting: isResetting } = useAction(resetPassword);

  const onResetSubmit = async (values: ResetPasswordFormValues) => {
    const toastId = toast.loading("Resetting password...");

    const result = await executeReset(values);

    if (!result) {
      toast.error("No response from server", { id: toastId });
      return;
    }

    if (result.validationErrors) {
      Object.entries(result.validationErrors).forEach(([field, errors]) => {
        if (errors && typeof errors === 'object' && '_errors' in errors) {
          const errorMessages = errors._errors as string[];
          if (errorMessages && errorMessages.length > 0) {
            resetForm.setError(field as keyof ResetPasswordFormValues, {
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
      router.push("/sign-in");
      return;
    }

    if (result.data && !result.data.success) {
      toast.error(result.data.message || "Failed to reset password", { id: toastId });
      return;
    }

    toast.error("An unexpected error occurred", { id: toastId });
  };

  return (
    <Form {...resetForm}>
      <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-6">
        {/* Password */}
        <FormField
          control={resetForm.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    disabled={isResetting}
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
          <Button type="submit" className="w-full" disabled={isResetting}>
            {isResetting ? (
              <div className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                Resetting...
              </div>
            ) : (
              "Reset Password"
            )}
          </Button>

          <p className="text-sm text-center text-muted-foreground">
            Remember your password?{" "}
            <Link
              href="/sign-in"
              className={`font-medium text-primary hover:underline ${isResetting ? "pointer-events-none opacity-50" : ""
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

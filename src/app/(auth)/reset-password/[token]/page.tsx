import ResetForm from "@/components/form/reset-password";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;

    // Hash the token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find verification token with matching token and type
    const verification = await prisma.verificationToken.findFirst({
        where: {
            token: hashedToken,
            type: "FORGOT_PASSWORD",
        },
        include: { user: true },
    });

    // Handle: token not found
    if (!verification) {
        return (
            <section className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                <h2 className="text-xl font-semibold text-red-600 mb-2">
                    Session Not Found
                </h2>
                <p className="text-gray-600 text-sm sm:text-base">
                    The password reset link is invalid or has already been used.{" "}
                    <Link
                        href="/forget-password"
                        className={`font-medium text-primary hover:underline
                            }`}
                    >
                        Please request a new one.
                    </Link>
                </p>
            </section>
        );
    }

    // Check expiration using `expiresAt`
    const isExpired = verification.expiresAt < new Date();

    if (isExpired) {
        return (
            <section className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                <h2 className="text-xl font-semibold text-amber-600 mb-2">
                    Session Expired
                </h2>
                <p className="text-gray-600 text-sm sm:text-base">
                    This password reset link has expired.{" "}
                    <Link
                        href="/forget-password"
                        className={`font-medium text-primary hover:underline
                            }`}
                    >
                        Please request a new one.
                    </Link>
                </p>
            </section>
        );
    }

    // Valid token: show reset form
    return (
        <section>
            <div className="text-center mb-4">
                <h2 className="text-xl font-semibold text-emerald-600">
                    Reset Your Password
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                    Enter your new password below
                </p>
            </div>
            <ResetForm token={token} />
        </section>
    );
}

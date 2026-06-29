"use server";

import { actionClient } from "@/lib/next-safe-action";
import { signupSchema, signinSchema, forgotPasswordSchema, resetPasswordSchema } from "@/schema";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendVerificationEmail, sendPasswordResetEmail } from "@/lib/nodemailer";
import { returnValidationErrors } from "next-safe-action";
import { signIn } from "@/lib/auth";
import { TokenType, User } from "@prisma/client"
import { avatarUrlWithFallback } from "@/lib/utils";

export const createUser = actionClient
  .inputSchema(signupSchema)
  .action(async ({ parsedInput }) => {
    const { email, password, name } = parsedInput;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) returnValidationErrors(signupSchema, {
      email: {
        _errors: ["Email already registered"],
      },
    });

    const token = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const expiryMinutes = Number(process.env.EMAIL_VERIFY_EXPIRY_MINUTES ?? 1440);
    const expires = new Date(Date.now() + expiryMinutes * 60 * 1000);

    const hashedPassword = await bcrypt.hash(password, 10);
    const isAdmin = email === process.env.ADMIN_EMAIL;

    const avater = avatarUrlWithFallback(name)

    let user: User;

    await prisma.$transaction(async (tx) => {
      user = await tx.user.create({
        data: { email, name, password: hashedPassword, role: isAdmin ? "ADMIN" : "USER", image: avater },
      });

      await tx.verificationToken.create({
        data: {
          token: hashedToken,
          userId: user.id,
          type: TokenType['VERIFY_EMAIL'],
          expiresAt: expires,
        },
      });
    });

    const verifyUrl = `${process.env.APP_URL}/api/verify-email/${token}`;
    const emailResult = await sendVerificationEmail(email, verifyUrl, name);
    if (!emailResult.success) {
      await prisma.$transaction(async (tx) => {
        await tx.verificationToken.deleteMany({
          where: { userId: user.id },
        });
        await tx.user.delete({
          where: { id: user.id },
        });
      });

      returnValidationErrors(signupSchema, {
        email: {
          _errors: ["Unable to sent email"],
        },
      })
    }
    return {
      success: true,
      message: "Verification email sent. Please check your inbox.",
      token: token
    };
  });

export const signInUser = actionClient
  .inputSchema(signinSchema)
  .action(async ({ parsedInput }) => {
    const { email, password } = parsedInput;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) returnValidationErrors(signinSchema, {
      email: {
        _errors: ["Invalid credentials."],
      },
      password: {
        _errors: ["Invalid credentials."],
      },
    });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) returnValidationErrors(signinSchema, {
      email: {
        _errors: ["Invalid credentials."],
      },
      password: {
        _errors: ["Invalid credentials."],
      },
    });

    if (!user.emailVerified) {
      returnValidationErrors(signinSchema, {
        email: { _errors: ["Please verify your email before signing in."] },
      });
    }

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      return { success: false, message: "Invalid email or password" };
    }

    return { success: true, message: "Signed in successfully" };
  });

export const requestPasswordReset = actionClient
  .inputSchema(forgotPasswordSchema)
  .action(async ({ parsedInput }) => {
    const { email } = parsedInput;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) returnValidationErrors(forgotPasswordSchema, {
      email: {
        _errors: ["Account not found."],
      },
    })

    const token = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const expiryMinutes = Number(process.env.PASSWORD_RESET_EXPIRY_MINUTES ?? 60);
    const expires = new Date(Date.now() + expiryMinutes * 60 * 1000);

    // Clean up previous tokens for this user
    await prisma.verificationToken.deleteMany({ where: { userId: user.id } });

    await prisma.verificationToken.create({
      data: {
        token: hashedToken,
        userId: user.id,
        type: TokenType['FORGOT_PASSWORD'],
        expiresAt: expires
      },
    });

    const resetUrl = `${process.env.APP_URL}/reset-password/${token}`;
    await sendPasswordResetEmail(user.email, resetUrl, user.name ?? "there");

    return {
      success: true,
      message: "Reset link has been sent.",
      token: token
    };
  });

export const resetPassword = actionClient
  .inputSchema(resetPasswordSchema)
  .action(async ({ parsedInput }) => {
    const { token, password } = parsedInput;

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const record = await prisma.verificationToken.findUnique({ where: { token: hashedToken } });
    if (!record) {
      return { success: false, message: "Invalid or expired token." };
    }
    if (record.expiresAt < new Date()) {
      await prisma.verificationToken.delete({ where: { token: hashedToken } });
      return { success: false, message: "Token expired." };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { password: hashedPassword } }),
      prisma.verificationToken.deleteMany({ where: { userId: record.userId } }),
    ]);

    return { success: true, message: "Password has been reset. You can now sign in." };
  });
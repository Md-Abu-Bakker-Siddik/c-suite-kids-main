import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const verification = await prisma.verificationToken.findUnique({
    where: { token: hashedToken },
    include: { user: true },
  });

  if (!verification) return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 });
  if (verification.expiresAt < new Date()) return NextResponse.json({ error: "Token expired" }, { status: 400 });

  const user = verification.user;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    }),
    prisma.verificationToken.delete({
      where: { token: hashedToken },
    }),
  ]);
  
   return NextResponse.redirect(new URL(`/sign-in`, req.url))

}

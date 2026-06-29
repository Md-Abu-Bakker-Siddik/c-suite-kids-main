
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.redirect(new URL("/sign-in", req.url));

  if (session.user.role === "ADMIN") return NextResponse.redirect(new URL("/admin/dashboard", req.url)); 
  if (session.user.role === "USER") return NextResponse.redirect(new URL(`/user/dashboard`, req.url));
}

import type React from "react"
import Image from "next/image"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { auth, signOut } from "@/lib/auth"
import { MobileNav } from "@/components/mobile-nav"
import { DesktopNav } from "@/components/desktop-nav"

export default async function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    const session = await auth()
    if (!session) return

    const signOutAction = async () => {
        "use server"
        await signOut({ redirectTo: "/sign-in" })
    }

    return (
        <div className="min-h-screen bg-background">
            <header className="border-b border-border bg-background">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Image
                            src="/logo.png"
                            alt="C-Suite Kids Logo"
                            width={180}
                            height={60}
                            className="w-[80px] sm:w-[120px] md:w-[100px] lg:w-[110px]"
                            priority
                        />
                    </div>

                    {/* User Info and Navigation */}
                    <div className="flex items-center gap-x-4">
                        {/* Desktop Navigation */}
                        <DesktopNav 
                            userId={session.user.id}
                            role={session.user.role}
                            signOutAction={signOutAction}
                        />

                        {/* User Info - Desktop Only */}
                        <div className="hidden md:flex items-center gap-x-2.5">
                            <span className="text-md font-semibold">{session.user.name}</span>
                            {session.user.image ? (
                                <Image
                                    src={session.user.image}
                                    alt="avatar"
                                    width={32}
                                    height={32}
                                    className="rounded-full"
                                />
                            ) : (
                                <Avatar className="h-8 w-8 sm:h-9 sm:w-9">
                                    <AvatarImage src="/diverse-user-avatars.png" alt="User" />
                                    <AvatarFallback>U</AvatarFallback>
                                </Avatar>
                            )}
                        </div>

                        {/* Mobile Navigation */}
                        <MobileNav
                            userId={session.user.id}
                            userName={session.user.name || "User"}
                            userImage={session.user.image}
                            signOutAction={signOutAction}
                            role={session.user.role}
                        />
                    </div>
                </div>
            </header>
            {children}
        </div>
    )
}

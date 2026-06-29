"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Menu, User, LogOut, LayoutDashboard } from "lucide-react"
import { User as PrismaUser } from "@prisma/client"
import { cn } from "@/lib/utils"

interface MobileNavProps {
  userId: string
  userName: string
  userImage?: string | null
  signOutAction: () => Promise<void>
  role: PrismaUser['role']
}

export function MobileNav({ userId, userName, userImage, signOutAction, role }: MobileNavProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const dashboardPath = `/${role === 'ADMIN' ? "admin" : "user"}/dashboard`
  const profilePath = `/${userId}/profile`

  const isDashboardActive = pathname === dashboardPath
  const isProfileActive = pathname === profilePath

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          className="flex md:hidden items-center justify-center p-2 hover:bg-accent rounded-md transition-colors"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[280px] sm:w-[320px]">
        <SheetHeader className="border-b">
          <SheetTitle className="flex items-center gap-x-2.5">
            {userImage ? (
              <Image
                src={userImage}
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
            <span className="text-md font-semibold">{userName}</span>
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-4 px-4">
          <Link
            href={dashboardPath}
            className={cn(
              "flex items-center gap-x-2 px-3 py-2 text-sm font-medium hover:bg-accent rounded-md transition-colors",
              isDashboardActive && "bg-accent"
            )}
            onClick={() => setOpen(false)}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          <Link
            href={profilePath}
            className={cn(
              "flex items-center gap-x-2 px-3 py-2 text-sm font-medium hover:bg-accent rounded-md transition-colors",
              isProfileActive && "bg-accent"
            )}
            onClick={() => setOpen(false)}
          >
            <User className="h-4 w-4" />
            <span>Profile</span>
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="cursor-pointer flex items-center gap-x-2 px-3 py-2 text-sm font-medium hover:bg-accent rounded-md transition-colors w-full text-left"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out</span>
            </button>
          </form>
        </nav>
      </SheetContent>
    </Sheet>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { User, LogOut, LayoutDashboard } from "lucide-react"
import { User as PrismaUser } from "@prisma/client"
import { cn } from "@/lib/utils"

interface DesktopNavProps {
  userId: string
  role: PrismaUser['role']
  signOutAction: () => Promise<void>
}

export function DesktopNav({ userId, role, signOutAction }: DesktopNavProps) {
  const pathname = usePathname()

  const dashboardPath = `/${role === 'ADMIN' ? "admin" : "user"}/dashboard`
  const profilePath = `/${userId}/profile`

  const isDashboardActive = pathname === dashboardPath
  const isProfileActive = pathname === profilePath

  return (
    <nav className="hidden md:flex items-center gap-x-1">
      <Link
        href={dashboardPath}
        className={cn(
          "flex items-center gap-x-2 px-3 py-2 text-sm font-medium hover:bg-accent rounded-md transition-colors",
          isDashboardActive && "bg-accent"
        )}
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
      >
        <User className="h-4 w-4" />
        <span>Profile</span>
      </Link>
      <form action={signOutAction}>
        <button
          type="submit"
          className="cursor-pointer flex items-center gap-x-2 px-3 py-2 text-sm font-medium hover:bg-accent rounded-md transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </button>
      </form>
    </nav>
  )
}

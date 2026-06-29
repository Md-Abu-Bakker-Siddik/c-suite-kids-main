import { notFound, redirect } from "next/navigation"
import { auth, signOut } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { User, Mail, Calendar, LogOut } from "lucide-react"
import Image from "next/image"

export default async function ProfilePage({
    params,
}: {
    params: Promise<{ user_id: string }>
}) {
    const { user_id } = await params
    const session = await auth()

    if (!session) {
        redirect("/sign-in")
    }

    // Ensure user can only view their own profile
    if (session.user.id !== user_id) {
        notFound()
    }

    const user = await prisma.user.findUnique({
        where: { id: user_id },
        select: {
            id: true,
            name: true,
            email: true,
            image: true,
            createdAt: true,
            role: true,
        },
    })

    if (!user) {
        notFound()
    }

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat("en-US", {
            month: "numeric",
            day: "numeric",
            year: "numeric",
        }).format(date)
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <Card className="mb-6">
                <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center">
                        {user.image ? (
                            <Image
                                src={user.image}
                                alt={user.name || "User"}
                                width={96}
                                height={96}
                                className="rounded-full mb-4"
                            />
                        ) : (
                            <Avatar className="h-24 w-24 mb-4">
                                <AvatarImage src="/diverse-user-avatars.png" alt="User" />
                                <AvatarFallback className="text-2xl bg-gradient-to-br from-purple-400 to-pink-400 text-white">
                                    {user.name?.charAt(0).toUpperCase() || "U"}
                                </AvatarFallback>
                            </Avatar>
                        )}
                        <h1 className="text-2xl font-bold mb-2">{user.name}</h1>
                        <span className="inline-block px-3 py-1 text-sm font-medium text-blue-700 bg-blue-100 rounded-full">
                            {user.role === "ADMIN" ? "Admin" : "Student"}
                        </span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="pt-6">
                    <h2 className="text-xl font-semibold mb-2">Profile Information</h2>
                    <p className="text-sm text-muted-foreground mb-6">
                        Your account details and information
                    </p>

                    <div className="space-y-6">
                        <div className="flex items-start gap-3">
                            <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-muted-foreground">
                                    Full Name
                                </p>
                                <p className="text-base mt-1">{user.name || "Not provided"}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                <p className="text-base mt-1">{user.email}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-muted-foreground">
                                    Member Since
                                </p>
                                <p className="text-base mt-1">{formatDate(user.createdAt)}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="mt-6">
                <CardContent className="pt-6">
                    <form action={async () => {
                        "use server"
                        await signOut({ redirectTo: "/sign-in" })
                    }}>
                        <Button
                            type="submit"
                            variant="destructive"
                            className="w-full"
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Sign Out
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

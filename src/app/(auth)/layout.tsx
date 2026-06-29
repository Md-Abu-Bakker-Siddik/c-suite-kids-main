import { Card, CardContent } from "@/components/ui/card"

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <section className="min-h-screen bg-gradient-to-r from-emerald-600 via-emerald-500 to-cyan-400 flex justify-center items-center">
      {/* Main Content */}
      <section className="flex justify-center p-4">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

          {/* Left Side (Info + Text) */}
          <div className="text-white text-center lg:text-left flex flex-col items-center lg:items-start space-y-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
              Learn English with Fun!
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-md mt-3">
              Join thousands of students mastering English through interactive games and stories.
            </p>
          </div>

          {/* Right Side (Auth Card) */}
          <div className="flex justify-center lg:justify-end">
            <Card className="bg-white/95 min-h-[575px] backdrop-blur-sm shadow-xl rounded-2xl w-full max-w-lg">
              <CardContent className="p-6 sm:p-8">
                {children}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </section>
  )
}

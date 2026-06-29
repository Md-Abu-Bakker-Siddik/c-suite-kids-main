import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, Trophy, Users, Play } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function Home() {
  return (
    <section className="min-h-screen bg-gradient-to-r from-emerald-600 via-emerald-500 to-cyan-400 flex items-start justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl mt-12">
        {/* Logo */}
        <div className="flex justify-center mb-4 sm:-mb-6">
          <Image
            src="/logo.png"
            alt="Fun English Adventure Logo"
            width={600}
            height={600}
            className="w-36 h-36 lg:w-48 lg:h-48 object-contain"
            priority
          />
        </div>

        {/* Hero Content */}
        <div className="flex flex-col justify-center items-center gap-3 sm:gap-4 mb-8 sm:mb-6 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white text-balance">
            Fun English Adventure
          </h1>
          <p className="text-white/90 text-sm sm:text-base md:text-lg max-w-2xl text-balance">
            Master English through fun interactive games and stories designed for kids aged 9-13!
          </p>
          <Link href="/sign-in">
            <Button className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-md text-sm sm:text-base">
              <Play className="w-4 h-4 mr-2" />
              Start Learning
            </Button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
          {/* Interactive Stories Card */}
          <Card className="bg-white">
            <CardContent className="pt-6 sm:pt-8 pb-6 px-4 sm:px-6 text-center">
              <div className="flex justify-center mb-3 sm:mb-4">
                <BookOpen className="w-10 h-10 sm:w-12 sm:h-12 text-gray-700" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">Interactive Stories</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Learn English through engaging stories and interactive tales. Exciting fun for kids and young learners.
              </p>
            </CardContent>
          </Card>

          {/* Level System Card */}
          <Card className="bg-white">
            <CardContent className="pt-6 sm:pt-8 pb-6 px-4 sm:px-6 text-center">
              <div className="flex justify-center mb-3 sm:mb-4">
                <Trophy className="w-10 h-10 sm:w-12 sm:h-12 text-yellow-500" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">Level System</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Progress through 4 learning levels with 10 gradual levels. Track your improvement over time.
              </p>
            </CardContent>
          </Card>

          {/* Kid-Friendly Card */}
          <Card className="bg-white sm:col-span-2 lg:col-span-1">
            <CardContent className="pt-6 sm:pt-8 pb-6 px-4 sm:px-6 text-center">
              <div className="flex justify-center mb-3 sm:mb-4">
                <Users className="w-10 h-10 sm:w-12 sm:h-12 text-gray-700" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">Kid-Friendly</h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                Designed specifically for children aged 9-13 with colorful visuals and engaging content.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

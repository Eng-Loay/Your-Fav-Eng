"use client"

import { Navbar } from "@/components/navbar/navbar"
import { MarketingPrecisionHero } from "@/components/marketing/marketing-precision-hero"
import { HomeCourses, LessonSteps } from "@/components/home/home-course-sections"
import { MarketingMembershipPackages } from "@/components/marketing/marketing-membership-packages"
import { CTASection } from "@/components/cta/cta-section"
import { Footer } from "@/components/footer/footer"

export default function Home() {
  return (
    <main className="relative">
      <Navbar />
      <MarketingPrecisionHero />
      <LessonSteps />
      <HomeCourses />
      <MarketingMembershipPackages />
      <CTASection />
      <Footer />
    </main>
  )
}

"use client"

import * as React from "react"
import { ScrollTrigger, registerGsapPlugins } from "../motion/gsapConfig"
import { ScrollProgressBar } from "../motion/ScrollProgressBar"
import { LandingNavbar } from "../components/LandingNavbar"
import { LandingHero } from "../components/LandingHero"
import { LandingMarquee } from "../components/LandingMarquee"
import { LandingPortalsShowcase } from "../components/LandingPortalsShowcase"
import { LandingInstructorsSection } from "../components/LandingInstructorsSection"
import { LandingCoursesSection } from "../components/LandingCoursesSection"
import { LandingFeaturesBento } from "../components/LandingFeaturesBento"
import { LandingHowItWorks } from "../components/LandingHowItWorks"
import { LandingPricing } from "../components/LandingPricing"
import { LandingFaqAndFooter } from "../components/LandingFaqAndFooter"

export function LandingPage() {
  React.useEffect(() => {
    registerGsapPlugins()

    // Ensure ScrollTrigger measurements stay exact after web fonts & hero image load
    const refresh = () => ScrollTrigger.refresh()
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refresh)
    }
    window.addEventListener("load", refresh)
    const timer = window.setTimeout(refresh, 350)

    return () => {
      window.removeEventListener("load", refresh)
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white text-[#243B53]">
      <ScrollProgressBar />
      <LandingNavbar />
      <LandingHero />
      <LandingMarquee />
      <LandingPortalsShowcase />
      <LandingInstructorsSection />
      <LandingCoursesSection />
      <LandingFeaturesBento />
      <LandingHowItWorks />
      <LandingPricing />
      <LandingFaqAndFooter />
    </div>
  )
}

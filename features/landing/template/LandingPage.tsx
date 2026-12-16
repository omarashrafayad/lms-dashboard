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
import { useLandingData } from "../hooks/useLandingData"
import type { LandingPageResponse } from "../types/landing.types"

interface LandingPageProps {
  initialData?: LandingPageResponse | null
}

function LandingPageSkeleton() {
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-gradient-to-br from-[#FFF6E5] via-[#FFFBF2] to-[#F0F4F8] text-[#243B53]">
      <LandingNavbar />
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5 animate-pulse">
            <div className="h-7 w-64 rounded-full bg-[#243B53]/15" />
            <div className="h-14 w-full rounded-2xl bg-[#243B53]/12" />
            <div className="h-14 w-4/5 rounded-2xl bg-[#FFB543]/25" />
            <div className="h-5 w-full rounded-xl bg-[#243B53]/10" />
            <div className="h-5 w-3/4 rounded-xl bg-[#243B53]/10" />
            <div className="flex gap-3 pt-2">
              <div className="h-12 w-48 rounded-2xl bg-[#FFB543]/40" />
              <div className="h-12 w-40 rounded-2xl bg-[#243B53]/20" />
            </div>
          </div>
          <div className="lg:col-span-6 animate-pulse">
            <div className="aspect-[4/3] rounded-[2.25rem] bg-white/80 border-2 border-[#FFB543]/40 shadow-xl" />
          </div>
        </div>
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-white/90 border border-[#FFB543]/30"
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export function LandingPage({ initialData }: LandingPageProps = {}) {
  const { data, isLoading } = useLandingData(initialData)
  const resolvedData = data ?? initialData ?? null
  const showSkeleton = !resolvedData && isLoading

  React.useEffect(() => {
    if (showSkeleton) return
    registerGsapPlugins()

    // Ensure ScrollTrigger measurements stay exact after dynamic data, web fonts & hero image load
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
  }, [showSkeleton, resolvedData])

  if (showSkeleton) {
    return <LandingPageSkeleton />
  }

  const config = resolvedData?.config ?? null

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white text-[#243B53]">
      <ScrollProgressBar />
      <LandingNavbar config={config} />
      <LandingHero config={config} stats={resolvedData?.stats} />
      <LandingMarquee
        heading={config?.tickerHeading}
        items={resolvedData?.tickerItems}
      />
      <LandingPortalsShowcase config={config} portals={resolvedData?.portals} />
      <LandingInstructorsSection
        config={config}
        instructors={resolvedData?.instructors}
      />
      <LandingCoursesSection config={config} courses={resolvedData?.courses} />
      <LandingFeaturesBento
        config={config}
        capabilities={resolvedData?.capabilities}
      />
      <LandingHowItWorks config={config} steps={resolvedData?.workflowSteps} />
      <LandingPricing config={config} plans={resolvedData?.pricingPlans} />
      <LandingFaqAndFooter config={config} faqs={resolvedData?.faqs} />
    </div>
  )
}

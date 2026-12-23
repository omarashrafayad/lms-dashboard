"use client"

import * as React from "react"
import Link from "next/link"
import {
  Sparkles,
  LayoutGrid,
  Layers,
  ListChecks,
  HelpCircle,
  Image as ImageIcon,
  ExternalLink,
  Globe,
} from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import { cn } from "@/lib/utils"
import {
  CapabilitiesManager,
  FaqsManager,
  TickerItemsManager,
  WorkflowStepsManager,
} from "../components/SimpleCmsManagers"
import { PortalsManager } from "../components/PortalsManager"
import { MediaManager } from "../components/MediaManager"
import {
  useLandingTickerItems,
  useLandingPortals,
  useLandingCapabilities,
  useLandingWorkflowSteps,
  useLandingFaqs,
} from "../hooks/useLandingCms"

type CmsTabId =
  | "ticker"
  | "portals"
  | "capabilities"
  | "workflow"
  | "faqs"
  | "media"

export default function LandingCmsPage() {
  const [activeTab, setActiveTab] = React.useState<CmsTabId>("ticker")

  const { data: tickerItems = [] } = useLandingTickerItems()
  const { data: portals = [] } = useLandingPortals()
  const { data: capabilities = [] } = useLandingCapabilities()
  const { data: workflowSteps = [] } = useLandingWorkflowSteps()
  const { data: faqs = [] } = useLandingFaqs()

  const cmsTabs: {
    id: CmsTabId
    label: string
    description: string
    icon: React.ComponentType<{ className?: string }>
    count?: number
  }[] = [
    {
      id: "ticker",
      label: "Ticker Marquee",
      description: "Scrolling ecosystem highlights",
      icon: Sparkles,
      count: tickerItems.length,
    },
    {
      id: "portals",
      label: "Portals",
      description: "Role showcase workspaces",
      icon: LayoutGrid,
      count: portals.length,
    },
    {
      id: "capabilities",
      label: "Capabilities",
      description: "Core platform engines",
      icon: Layers,
      count: capabilities.length,
    },
    {
      id: "workflow",
      label: "Workflow Steps",
      description: "4-step onboarding journey",
      icon: ListChecks,
      count: workflowSteps.length,
    },
    {
      id: "faqs",
      label: "FAQs",
      description: "Frequently asked questions",
      icon: HelpCircle,
      count: faqs.length,
    },
    {
      id: "media",
      label: "Media Library",
      description: "Uploaded images & assets",
      icon: ImageIcon,
    },
  ]

  const currentTab = cmsTabs.find((t) => t.id === activeTab)

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Landing Page CMS"
        description="Manage landing page ticker items, role portals, capabilities, workflow steps, FAQs, and media assets."
      />

      <main className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-7xl w-full mx-auto pb-16">
        {/* Navy + Orange CMS Studio Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20">
          <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/22 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 size-60 rounded-full bg-[#F59E0B]/14 blur-3xl" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="size-13 rounded-2xl bg-[#F59E0B]/20 border border-[#FFB543]/35 text-[#FFB543] flex items-center justify-center shrink-0">
                <Globe className="size-6" />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFD27D]">
                  <Sparkles className="size-3.5 text-[#FFB543]" />
                  Public Website Content Studio
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  Landing Page CMS
                </h1>
                <p className="text-xs text-slate-200/85 max-w-xl">
                  Edit, reorder, activate, or publish sections live on the public landing page with instant visual consistency.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/?preview=true"
                target="_blank"
                className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-[#1E3348] text-xs font-bold shadow-sm transition-all"
              >
                <ExternalLink className="size-3.5" />
                <span>Preview Live Landing</span>
              </Link>
            </div>
          </div>

          {/* Quick Live Module Counters */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-white/15">
            {cmsTabs
              .filter((t) => t.count !== undefined)
              .map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={cn(
                    "p-3 rounded-xl text-left transition-all cursor-pointer border",
                    activeTab === t.id
                      ? "bg-white/18 border-[#FFB543]/60 shadow-xs"
                      : "bg-white/8 hover:bg-white/12 border-white/10"
                  )}
                >
                  <span className="text-[11px] text-slate-200/85 block truncate">
                    {t.label}
                  </span>
                  <span className="text-xl font-extrabold text-white mt-0.5 block">
                    {t.count}
                  </span>
                </button>
              ))}
          </div>
        </section>

        {/* Modern Pill Navigation Bar */}
        <nav className="p-1.5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {cmsTabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
                    isActive
                      ? "bg-[#243B53] text-white shadow-xs"
                      : "text-zinc-600 hover:text-[#243B53] hover:bg-zinc-100"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4",
                      isActive ? "text-[#FFB543]" : "text-zinc-400"
                    )}
                  />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded-md text-[10px] font-bold",
                        isActive
                          ? "bg-white/15 text-[#FFD27D]"
                          : "bg-zinc-100 text-zinc-500"
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </nav>

        {/* Active Module Display Container */}
        <section className="rounded-3xl bg-white border border-zinc-200/80 shadow-2xs p-6 md:p-7">
          {currentTab && (
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#243B53]/55 mb-5 pb-3 border-b border-zinc-100">
              <currentTab.icon className="size-3.5 text-[#F59E0B]" />
              <span>{currentTab.label}</span>
              <span className="text-zinc-300">·</span>
              <span className="font-medium normal-case text-zinc-400">
                {currentTab.description}
              </span>
            </div>
          )}

          {activeTab === "ticker" && <TickerItemsManager />}
          {activeTab === "portals" && <PortalsManager />}
          {activeTab === "capabilities" && <CapabilitiesManager />}
          {activeTab === "workflow" && <WorkflowStepsManager />}
          {activeTab === "faqs" && <FaqsManager />}
          {activeTab === "media" && <MediaManager />}
        </section>
      </main>
    </div>
  )
}

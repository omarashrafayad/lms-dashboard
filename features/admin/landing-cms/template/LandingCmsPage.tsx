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

type CmsTabId =
  | "ticker"
  | "portals"
  | "capabilities"
  | "workflow"
  | "faqs"
  | "media"

const CMS_TABS: {
  id: CmsTabId
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { id: "ticker", label: "Ticker Marquee", icon: Sparkles },
  { id: "portals", label: "Portals", icon: LayoutGrid },
  { id: "capabilities", label: "Capabilities", icon: Layers },
  { id: "workflow", label: "Workflow Steps", icon: ListChecks },
  { id: "faqs", label: "FAQs", icon: HelpCircle },
  { id: "media", label: "Media Library", icon: ImageIcon },
]

export default function LandingCmsPage() {
  const [activeTab, setActiveTab] = React.useState<CmsTabId>("ticker")

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Landing Page CMS"
        description="Manage landing page ticker items, role portals, capabilities, workflow steps, FAQs, and media assets."
        actions={
          <Link
            href="/?preview=true"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-brand-orange text-white text-xs font-bold shadow-sm transition-colors"
          >
            <ExternalLink className="size-3.5" />
            <span>Preview Landing</span>
          </Link>
        }
      />

      <main className="p-6 md:p-8 flex flex-col gap-7 max-w-7xl w-full mx-auto pb-16">
        {/* Horizontal Pill Tabs */}
        <div className="p-2 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {CMS_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
                    isActive
                      ? "bg-[#FFF9F2] text-[#D97706] border border-[#FFB543]/60 shadow-2xs"
                      : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 border border-transparent"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4",
                      isActive ? "text-brand-orange" : "text-zinc-400"
                    )}
                  />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Active Module Content */}
        <div>
          {activeTab === "ticker" && <TickerItemsManager />}
          {activeTab === "portals" && <PortalsManager />}
          {activeTab === "capabilities" && <CapabilitiesManager />}
          {activeTab === "workflow" && <WorkflowStepsManager />}
          {activeTab === "faqs" && <FaqsManager />}
          {activeTab === "media" && <MediaManager />}
        </div>
      </main>
    </div>
  )
}

"use client"

import * as React from "react"
import { Newspaper, CheckCircle2, FileEdit } from "lucide-react"
import { cn } from "@/lib/utils"

export interface NewsStatsProps {
  totalCount: number
  publishedCount: number
  draftCount: number
}

export function NewsStats({
  totalCount,
  publishedCount,
  draftCount,
}: NewsStatsProps) {
  const cards = [
    {
      title: "Total News Articles",
      value: totalCount.toLocaleString(),
      subtitle: "All articles across the platform",
      badge: "Catalog",
      badgeClass: "text-[#243B53] bg-[#243B53]/8 border-[#243B53]/15",
      icon: Newspaper,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
      dotColor: "bg-[#243B53]",
    },
    {
      title: "Published Articles",
      value: publishedCount.toLocaleString(),
      subtitle: "Live and visible to students & parents",
      badge: "Live",
      badgeClass: "text-emerald-700 bg-emerald-50 border-emerald-200/70",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      dotColor: "bg-emerald-500",
    },
    {
      title: "Draft Articles",
      value: draftCount.toLocaleString(),
      subtitle: "Unpublished items in review",
      badge: "Draft",
      badgeClass: "text-[#B45309] bg-amber-50 border-amber-200/70",
      icon: FileEdit,
      iconBg: "bg-amber-50 text-[#D97706]",
      dotColor: "bg-[#F59E0B]",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.title}
            className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:border-[#243B53]/25 transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    "size-9 rounded-xl flex items-center justify-center",
                    card.iconBg
                  )}
                >
                  <Icon className="size-4.5" />
                </div>
                <span className="text-xs font-semibold text-zinc-600">
                  {card.title}
                </span>
              </div>
              <span className={cn("size-2 rounded-full", card.dotColor)} />
            </div>

            <div className="flex items-center justify-between mt-4 mb-1.5">
              <span className="text-3xl font-extrabold text-[#243B53] tracking-tight">
                {card.value}
              </span>
              <span
                className={cn(
                  "text-[11px] font-semibold border rounded-full px-2.5 py-0.5",
                  card.badgeClass
                )}
              >
                {card.badge}
              </span>
            </div>

            <span className="text-[11px] text-zinc-400">{card.subtitle}</span>
          </div>
        )
      })}
    </div>
  )
}

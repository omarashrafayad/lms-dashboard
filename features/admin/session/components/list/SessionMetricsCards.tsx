"use client"

import * as React from "react"
import { Calendar, Clock, Play, CheckCircle2 } from "lucide-react"

export interface SessionMetricsCardsProps {
  total: number
  upcoming: number
  inProgress: number
  completed: number
}

export function SessionMetricsCards({
  total,
  upcoming,
  inProgress,
  completed,
}: SessionMetricsCardsProps) {
  const cards = [
    {
      title: "Total Sessions",
      value: total,
      icon: Calendar,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
    },
    {
      title: "Upcoming",
      value: upcoming,
      icon: Clock,
      iconBg: "bg-sky-50 text-sky-700",
    },
    {
      title: "In Progress",
      value: inProgress,
      icon: Play,
      iconBg: "bg-amber-50 text-[#D97706]",
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-700",
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4.5">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.title}
            className="bg-white rounded-2xl border border-zinc-200/80 p-5 flex flex-col justify-between shadow-2xs hover:border-[#243B53]/25 transition-colors min-h-[110px]"
          >
            <div className="flex items-center justify-between">
              <div
                className={`size-9 rounded-xl flex items-center justify-center ${card.iconBg}`}
              >
                <Icon className="size-4 stroke-[2]" />
              </div>
            </div>

            <div className="flex flex-col mt-3">
              <span className="text-2xl font-extrabold text-[#243B53] tracking-tight">
                {card.value.toLocaleString()}
              </span>
              <span className="text-xs text-zinc-500 font-medium mt-0.5">
                {card.title}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

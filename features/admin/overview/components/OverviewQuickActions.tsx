"use client"

import * as React from "react"
import Link from "next/link"
import { UserPlus, GraduationCap, Users, CalendarPlus, ArrowRight } from "lucide-react"

interface QuickAction {
  title: string
  description: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  bg: string
}

const actions: QuickAction[] = [
  {
    title: "Add New Student",
    description: "Register and assign a student to grade and system",
    href: "/student/add",
    icon: GraduationCap,
    color: "text-[#D97706]",
    bg: "bg-amber-50 group-hover:bg-amber-100/80",
  },
  {
    title: "Add New Teacher",
    description: "Onboard teacher and assign subjects & availability",
    href: "/teacher/add",
    icon: UserPlus,
    color: "text-[#243B53]",
    bg: "bg-[#243B53]/10 group-hover:bg-[#243B53]/15",
  },
  {
    title: "Browse Students",
    description: "Filter, inspect profiles, and manage enrollment",
    href: "/student/student_list",
    icon: Users,
    color: "text-[#243B53]",
    bg: "bg-[#243B53]/10 group-hover:bg-[#243B53]/15",
  },
  {
    title: "Browse Teachers",
    description: "View teacher directory, subjects, and schedules",
    href: "/teacher/teacher_list",
    icon: CalendarPlus,
    color: "text-[#D97706]",
    bg: "bg-amber-50 group-hover:bg-amber-100/80",
  },
]

export function OverviewQuickActions() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#243B53]">Quick Shortcuts</h2>
        <span className="text-xs text-zinc-400">Frequently used actions</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <Link
              key={action.title}
              href={action.href}
              className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:shadow-sm hover:border-[#F59E0B]/50 transition-all duration-200 flex items-start gap-3.5 group cursor-pointer"
            >
              <div
                className={`size-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${action.bg} ${action.color}`}
              >
                <Icon className="size-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#243B53] group-hover:text-[#D97706] transition-colors">
                    {action.title}
                  </span>
                  <ArrowRight className="size-3.5 text-zinc-300 group-hover:text-[#F59E0B] group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">
                  {action.description}
                </p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

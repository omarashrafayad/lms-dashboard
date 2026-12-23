"use client"

import * as React from "react"
import Link from "next/link"
import {
  GraduationCap,
  UserPlus,
  Users,
  BookOpen,
  FileCheck2,
  Calendar,
  ArrowRight,
} from "lucide-react"

interface QuickAction {
  title: string
  subtitle: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  iconStyle: string
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    title: "Add Student",
    subtitle: "Enroll & assign grade",
    href: "/student/add",
    icon: GraduationCap,
    iconStyle: "bg-amber-50 text-[#D97706] group-hover:bg-[#FFB543]/25",
  },
  {
    title: "Add Teacher",
    subtitle: "Subjects & time slots",
    href: "/teacher/add",
    icon: UserPlus,
    iconStyle: "bg-[#243B53]/10 text-[#243B53] group-hover:bg-[#243B53]/15",
  },
  {
    title: "Add Parent",
    subtitle: "Link family guardian",
    href: "/parent/add",
    icon: Users,
    iconStyle: "bg-teal-50 text-[#0D9488] group-hover:bg-teal-100/80",
  },
  {
    title: "Create Course",
    subtitle: "Category & syllabus",
    href: "/courses/add",
    icon: BookOpen,
    iconStyle: "bg-amber-50 text-[#D97706] group-hover:bg-[#FFB543]/25",
  },
  {
    title: "Create Exam",
    subtitle: "Timed quiz & grading",
    href: "/academic/exams/add",
    icon: FileCheck2,
    iconStyle: "bg-[#243B53]/10 text-[#243B53] group-hover:bg-[#243B53]/15",
  },
  {
    title: "Live Sessions",
    subtitle: "Bookings & schedule",
    href: "/sessions",
    icon: Calendar,
    iconStyle: "bg-teal-50 text-[#0D9488] group-hover:bg-teal-100/80",
  },
]

export function OverviewQuickActions() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#243B53]">Quick Actions</h2>
        <span className="text-xs text-zinc-400">One-click admin workflows</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon
          return (
            <Link
              key={action.title}
              href={action.href}
              className="p-3.5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:shadow-sm hover:border-[#F59E0B]/50 transition-all duration-200 flex flex-col gap-3 group"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`size-9 rounded-xl flex items-center justify-center transition-colors ${action.iconStyle}`}
                >
                  <Icon className="size-4.5" />
                </div>
                <ArrowRight className="size-3.5 text-zinc-300 group-hover:text-[#F59E0B] group-hover:translate-x-0.5 transition-all" />
              </div>

              <div className="min-w-0">
                <span className="text-xs font-bold text-[#243B53] group-hover:text-[#D97706] transition-colors block truncate">
                  {action.title}
                </span>
                <span className="text-[11px] text-zinc-400 block truncate mt-0.5">
                  {action.subtitle}
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

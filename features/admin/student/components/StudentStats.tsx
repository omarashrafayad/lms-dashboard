"use client"

import * as React from "react"
import { Plus, Users, UserCheck, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { PermissionGate } from "@/components/shared/PermissionGate"

export interface StudentStatsProps {
  totalCount: number
  totalStudents?: number
  activeStudents?: number
  newThisMonth?: number
  onAddStudent?: () => void
}

export function StudentStats({
  totalCount,
  totalStudents,
  activeStudents = 0,
  newThisMonth = 0,
  onAddStudent,
}: StudentStatsProps) {
  const resolvedTotal = totalStudents ?? totalCount
  const activePercent =
    resolvedTotal > 0 ? Math.round((activeStudents / resolvedTotal) * 100) : 0

  const statsData = [
    {
      title: "Total Students",
      value: resolvedTotal.toLocaleString(),
      subtitle: "Registered across all academic stages",
      badge: `${totalCount.toLocaleString()} shown`,
      badgeClass: "text-[#243B53] bg-[#243B53]/8 border-[#243B53]/15",
      icon: Users,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
      dotColor: "bg-[#243B53]",
    },
    {
      title: "Active Students",
      value: activeStudents.toLocaleString(),
      subtitle: "Currently active student accounts",
      badge: `${activePercent}% active`,
      badgeClass: "text-emerald-700 bg-emerald-50 border-emerald-200/70",
      icon: UserCheck,
      iconBg: "bg-emerald-50 text-emerald-600",
      dotColor: "bg-emerald-500",
    },
    {
      title: "New This Month",
      value: newThisMonth.toLocaleString(),
      subtitle: "Newly enrolled this calendar month",
      badge: "This month",
      badgeClass: "text-amber-700 bg-amber-50 border-amber-200/70",
      icon: UserPlus,
      iconBg: "bg-amber-50 text-[#D97706]",
      dotColor: "bg-[#F59E0B]",
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Action and Count Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-500">
          {totalCount.toLocaleString()} {totalCount === 1 ? "student" : "students"} found
        </span>
        <PermissionGate anyPermissions={["identity.student.create", "identity.user.create"]}>
          <Link href="/student/add">
            <Button
              onClick={onAddStudent}
              className="bg-brand-orange hover:bg-brand-orange/90 text-white font-medium rounded-xl h-10 px-4 gap-2 shadow-2xs cursor-pointer transition-all hover:brightness-95"
            >
              <Plus className="size-4 stroke-[2.5]" />
              <span>Add Student</span>
            </Button>
          </Link>
        </PermissionGate>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {statsData.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.title}
              className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between hover:border-[#243B53]/25 transition-colors"
            >
              {/* Top row: Title & Icon */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={cn("size-8 rounded-xl flex items-center justify-center", stat.iconBg)}>
                    <Icon className="size-4" />
                  </div>
                  <span className="text-xs font-semibold text-zinc-600">
                    {stat.title}
                  </span>
                </div>
                <span className={cn("size-2 rounded-full", stat.dotColor)} />
              </div>

              {/* Middle row: Number and real status badge */}
              <div className="flex items-center justify-between mt-4 mb-1.5">
                <span className="text-3xl font-bold text-[#243B53] tracking-tight">
                  {stat.value}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-semibold border rounded-full px-2.5 py-0.5",
                    stat.badgeClass
                  )}
                >
                  {stat.badge}
                </span>
              </div>

              {/* Bottom: subtitle */}
              <span className="text-[11px] text-zinc-400 font-normal">
                {stat.subtitle}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

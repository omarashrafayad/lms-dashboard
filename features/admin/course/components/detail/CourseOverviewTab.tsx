"use client"

import * as React from "react"
import { BookOpen, Video, Clock, Users, Target } from "lucide-react"
import { CourseDetail } from "../../types/course.types"

export interface CourseOverviewTabProps {
  course: CourseDetail
}

export function CourseOverviewTab({ course }: CourseOverviewTabProps) {
  const statsList = [
    {
      label: "Total lessons",
      value: course.stats?.totalLessons ?? 0,
      icon: BookOpen,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
    },
    {
      label: "Total videos",
      value: course.stats?.totalVideos ?? 0,
      icon: Video,
      iconBg: "bg-amber-50 text-[#D97706]",
    },
    {
      label: "Estimated duration",
      value: course.stats?.estimatedDuration ?? (course.duration || "—"),
      icon: Clock,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
    },
    {
      label: "Total students",
      value: course.stats?.totalStudents ?? 0,
      icon: Users,
      iconBg: "bg-amber-50 text-[#D97706]",
    },
    {
      label: "Completion rate",
      value: course.stats?.completionRate ?? "0%",
      icon: Target,
      iconBg: "bg-[#243B53]/10 text-[#243B53]",
    },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
      {/* Left Column (Span 2) */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        {/* Card 1: Course Information */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 md:p-8 flex flex-col gap-5">
          <h3 className="text-sm font-bold text-[#243B53] tracking-tight">
            Course Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-xs">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                COURSE NAME
              </span>
              <span className="font-semibold text-zinc-900">
                {course.title}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                CATEGORY
              </span>
              <span className="font-semibold text-zinc-900">
                {course.category}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                LEVEL
              </span>
              <span className="font-semibold text-zinc-900">
                {course.level}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                INSTRUCTOR
              </span>
              <span className="font-semibold text-zinc-900">
                {course.instructor}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                LANGUAGE
              </span>
              <span className="font-semibold text-zinc-900">
                {course.language || "English"}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                DURATION
              </span>
              <span className="font-semibold text-zinc-900">
                {course.duration || "14h"}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                CERTIFICATE
              </span>
              <span className="font-semibold text-zinc-900">
                {course.certificateAvailable !== false ? "Included on Completion" : "Not Included"}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                STATUS
              </span>
              <span className="font-semibold text-zinc-900">
                {course.status}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Description */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 md:p-8 flex flex-col gap-3">
          <h3 className="text-sm font-bold text-[#243B53] tracking-tight">
            Description
          </h3>
          <p className="text-xs text-zinc-600 font-normal leading-relaxed">
            {course.description}
          </p>
        </div>

        {/* Card 3: Course Specifications & Requirements */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-6 md:p-8 flex flex-col gap-5">
          <h3 className="text-sm font-bold text-[#243B53] tracking-tight">
            Course Specifications & Prerequisites
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-xs">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                PREREQUISITES
              </span>
              <span className="font-semibold text-zinc-900">
                {course.prerequisites || "Basic arithmetic and introductory algebra foundations"}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                TARGET AUDIENCE
              </span>
              <span className="font-semibold text-zinc-900">
                {course.targetAudience || "Students, engineers, and self-learners"}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                ACCESS TYPE
              </span>
              <span className="font-semibold text-zinc-900">
                Full Lifetime Access
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                DOWNLOADABLE MATERIALS
              </span>
              <span className="font-semibold text-zinc-900">
                Supported for Offline Learning
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column (Span 1: 5 Stats Cards Stack) */}
      <div className="flex flex-col gap-4">
        {statsList.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs p-5 flex items-center gap-4 transition-all hover:border-[#F59E0B]/45"
            >
              <div
                className={`size-11 rounded-xl flex items-center justify-center shrink-0 ${stat.iconBg}`}
              >
                <Icon className="size-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-extrabold text-[#243B53] tracking-tight leading-tight">
                  {stat.value}
                </span>
                <span className="text-xs font-medium text-zinc-400">
                  {stat.label}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

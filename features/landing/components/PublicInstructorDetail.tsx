"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Calendar,
  BookOpen,
  Clock,
  Mail,
  Phone,
  Briefcase,
  Video,
  GraduationCap,
} from "lucide-react"
import { LandingNavbar } from "./LandingNavbar"
import { LandingFooter } from "./LandingFooter"
import { MagneticWrap } from "../motion/MagneticWrap"
import { gsap, useGSAP, registerGsapPlugins, EASE } from "../motion/gsapConfig"
import {
  useLandingData,
  usePublicTeacherDetail,
} from "../hooks/useLandingData"
import type { LandingPageResponse } from "../types/landing.types"
import type { ApiTeacher } from "@/features/admin/teacher/types/teacher.types"

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "IN"
  )
}

interface PublicInstructorDetailProps {
  instructorId: string
  initialData?: LandingPageResponse | null
  initialTeacher?: ApiTeacher | null
}

export function PublicInstructorDetail({
  instructorId,
  initialData,
  initialTeacher,
}: PublicInstructorDetailProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)

  const { data: landingData } = useLandingData(initialData)
  const config = (landingData ?? initialData)?.config ?? null

  const {
    data: teacherData,
    isLoading,
    isError,
  } = usePublicTeacherDetail(instructorId, initialTeacher)

  const teacher = teacherData ?? initialTeacher ?? null

  const uniqueSubjects = React.useMemo(
    () =>
      Array.from(
        new Set(
          (teacher?.specializations ?? [])
            .map((s) => s.subjectName?.trim())
            .filter(Boolean) as string[]
        )
      ),
    [teacher?.specializations]
  )

  const uniqueStages = React.useMemo(() => {
    const stages = new Set<string>()
    if (teacher?.educationStage?.trim()) stages.add(teacher.educationStage.trim())
    teacher?.specializations?.forEach((s) => {
      if (s.academicStageName?.trim()) stages.add(s.academicStageName.trim())
    })
    return Array.from(stages)
  }, [teacher?.educationStage, teacher?.specializations])

  const uniqueLevels = React.useMemo(
    () =>
      Array.from(
        new Set(
          (teacher?.specializations ?? [])
            .map((s) => s.teachingLevelName?.trim())
            .filter(Boolean) as string[]
        )
      ),
    [teacher?.specializations]
  )

  const weeklySchedule = React.useMemo(() => {
    const slots = teacher?.availabilitySlots ?? []
    return DAY_NAMES.map((dayName, dayIndex) => ({
      day: dayName,
      slots: slots.filter((s) => s.dayOfWeek === dayIndex),
    })).filter((group) => group.slots.length > 0)
  }, [teacher?.availabilitySlots])

  useGSAP(
    () => {
      if (isLoading || !teacher) return
      registerGsapPlugins()
      gsap.fromTo(
        ".inst-detail-reveal",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: EASE.editorial,
          clearProps: "transform",
        }
      )
    },
    { scope: containerRef, dependencies: [isLoading, teacher?.id] }
  )

  const availabilityLabel =
    teacher?.isAvailable === false
      ? "Unavailable"
      : teacher && !teacher.isActive
      ? "Inactive"
      : "Available"

  const totalSlots = teacher?.availabilitySlots?.length ?? 0

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#243B53]"
    >
      <LandingNavbar config={config} />

      <main className="flex-1 pt-24 pb-14 sm:pt-28 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6 sm:gap-8">
          {/* Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/instructors"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#243B53]/12 hover:border-[#FFB543] text-xs font-bold text-[#243B53] transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>All Instructors</span>
            </Link>
            <Link
              href="/"
              className="text-xs font-bold text-[#627D98] hover:text-[#243B53]"
            >
              Return to Landing Page
            </Link>
          </div>

          {isLoading && !teacher ? (
            <div className="flex flex-col gap-6 animate-pulse">
              <div className="h-80 rounded-[2.25rem] bg-white border border-[#243B53]/10" />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 h-72 rounded-3xl bg-white border border-[#243B53]/10" />
                <div className="lg:col-span-5 h-72 rounded-3xl bg-white border border-[#243B53]/10" />
              </div>
            </div>
          ) : isError || !teacher ? (
            <div className="p-14 rounded-[2rem] bg-white border border-[#243B53]/12 text-center flex flex-col items-center gap-4">
              <GraduationCap className="size-10 text-[#FFB543]" />
              <h1 className="text-xl font-extrabold text-[#243B53]">
                Instructor Not Found
              </h1>
              <p className="text-xs text-[#627D98] max-w-md">
                We couldn&apos;t load this instructor profile right now. Browse
                all available instructors instead.
              </p>
              <Link
                href="/instructors"
                className="px-5 py-2.5 rounded-xl bg-[#243B53] text-white text-xs font-bold"
              >
                Browse All Instructors
              </Link>
            </div>
          ) : (
            <>
              {/* Profile Hero Card */}
              <section className="inst-detail-reveal rounded-3xl sm:rounded-[2.25rem] bg-gradient-to-br from-[#FFF6E5] via-white to-[#EBF1F6] border border-[#FFB543]/45 p-5 sm:p-8 lg:p-10 shadow-lg shadow-[#243B53]/[0.05] grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                <div className="lg:col-span-4">
                  <div className="relative rounded-3xl overflow-hidden aspect-[4/3] border-2 border-white shadow-xl bg-gradient-to-br from-[#FFF4DE] to-[#FFE4B2] flex items-center justify-center">
                    {teacher.profilePhotoUrl ? (
                      <Image
                        src={teacher.profilePhotoUrl}
                        alt={teacher.fullName}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 35vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="size-24 rounded-3xl bg-white/95 border border-[#FFB543]/40 shadow-md flex items-center justify-center text-3xl font-black text-[#243B53]">
                        {getInitials(teacher.fullName || "Instructor")}
                      </div>
                    )}
                    <div
                      className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold shadow-sm ${
                        availabilityLabel === "Available"
                          ? "bg-[#0D9488] text-white"
                          : "bg-[#243B53] text-[#D9E2EC]"
                      }`}
                    >
                      <CheckCircle2 className="size-3.5" />
                      <span>{availabilityLabel}</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8 flex flex-col gap-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {uniqueSubjects.length > 0 ? (
                      uniqueSubjects.map((subj) => (
                        <span
                          key={subj}
                          className="px-3 py-1 rounded-full bg-[#243B53] text-[#FFB543] text-xs font-extrabold"
                        >
                          {subj}
                        </span>
                      ))
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-[#243B53] text-[#FFB543] text-xs font-extrabold">
                        Verified Instructor
                      </span>
                    )}
                    {typeof teacher.yearsOfExperience === "number" &&
                      teacher.yearsOfExperience > 0 && (
                        <span className="px-3 py-1 rounded-full bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/45 text-xs font-bold">
                          {teacher.yearsOfExperience}+ Years Experience
                        </span>
                      )}
                    {uniqueStages.map((st) => (
                      <span
                        key={st}
                        className="px-3 py-1 rounded-full bg-white border border-[#243B53]/12 text-[#334E68] text-xs font-bold"
                      >
                        {st}
                      </span>
                    ))}
                  </div>

                  <div>
                    <h1 className="text-2xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight break-words">
                      {teacher.fullName}
                    </h1>
                    {teacher.qualifications && (
                      <p className="text-sm font-semibold text-[#627D98] mt-1">
                        {teacher.qualifications}
                      </p>
                    )}
                  </div>

                  {teacher.bio && (
                    <p className="text-sm text-[#486581] leading-relaxed">
                      {teacher.bio}
                    </p>
                  )}

                  {(teacher.email || teacher.phoneNumber) && (
                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#486581]">
                      {teacher.email && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="size-3.5 text-[#F59E0B]" />
                          {teacher.email}
                        </span>
                      )}
                      {teacher.phoneNumber && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="size-3.5 text-[#0D9488]" />
                          {teacher.phoneNumber}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Real Key Stats Row */}
                  <div className="grid grid-cols-1 min-[440px]:grid-cols-3 gap-3 pt-1">
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#243B53]/10">
                      <span className="text-lg sm:text-xl font-extrabold text-[#0D9488] block">
                        {teacher.isActive ? "Active" : "Inactive"}
                      </span>
                      <span className="text-[11px] font-semibold text-[#627D98] flex items-center gap-1">
                        <CheckCircle2 className="size-3.5 shrink-0" /> Account Status
                      </span>
                    </div>
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#243B53]/10">
                      <span className="text-lg sm:text-xl font-extrabold text-[#243B53] block">
                        {totalSlots}
                      </span>
                      <span className="text-[11px] font-semibold text-[#627D98] flex items-center gap-1">
                        <Video className="size-3.5" /> Weekly Slots
                      </span>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-[#243B53]/10">
                      <span className="text-xl font-extrabold text-[#D97706] block">
                        {typeof teacher.yearsOfExperience === "number"
                          ? `${teacher.yearsOfExperience} yrs`
                          : `${teacher.specializations?.length || 0}`}
                      </span>
                      <span className="text-[11px] font-semibold text-[#627D98] flex items-center gap-1">
                        <Briefcase className="size-3.5" />
                        {typeof teacher.yearsOfExperience === "number"
                          ? "Experience"
                          : "Specializations"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <MagneticWrap strength={0.2}>
                      <Link
                        href="/login"
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-extrabold text-xs shadow-md shadow-[#FFB543]/30 transition-all"
                      >
                        <span>Book a Live Session</span>
                        <ArrowRight className="size-4" />
                      </Link>
                    </MagneticWrap>
                    <Link
                      href="/explore/courses"
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#243B53] hover:bg-[#1D3145] text-white font-bold text-xs transition-colors"
                    >
                      <BookOpen className="size-4 text-[#FFB543]" />
                      <span>Explore All Courses</span>
                    </Link>
                  </div>
                </div>
              </section>

              {/* Two-Column Real Details: Specializations + Weekly Availability */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="inst-detail-reveal lg:col-span-7 p-7 rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col gap-5">
                  <div className="flex items-center gap-2.5">
                    <span className="size-10 rounded-xl bg-[#FFF4DE] text-[#D97706] flex items-center justify-center">
                      <Award className="size-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#243B53]">
                        Academic Specializations &amp; Qualifications
                      </h2>
                      <p className="text-xs text-[#627D98]">
                        Verified subjects, academic stages, and teaching levels
                      </p>
                    </div>
                  </div>

                  {teacher.specializations && teacher.specializations.length > 0 ? (
                    <ul className="flex flex-col gap-3">
                      {teacher.specializations.map((sp, idx) => (
                        <li
                          key={`${sp.subjectId}-${sp.teachingLevelId}-${idx}`}
                          className="p-3.5 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[#243B53]"
                        >
                          <div className="flex items-center gap-2.5">
                            <CheckCircle2 className="size-4 text-[#0D9488] shrink-0" />
                            <span>{sp.subjectName || "Subject"}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {sp.academicStageName && (
                              <span className="px-2.5 py-0.5 rounded-lg bg-[#FFF4DE] text-[#B45309] text-[11px] font-bold">
                                {sp.academicStageName}
                              </span>
                            )}
                            {sp.teachingLevelName && (
                              <span className="px-2.5 py-0.5 rounded-lg bg-[#EBF1F6] text-[#243B53] text-[11px] font-bold">
                                {sp.teachingLevelName}
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#627D98] p-4 rounded-2xl bg-[#FAFBFD] border border-dashed border-[#243B53]/15">
                      No specialization entries listed yet.
                    </p>
                  )}

                  {teacher.history && (
                    <div className="pt-2 border-t border-[#243B53]/10">
                      <span className="text-xs font-extrabold text-[#627D98] uppercase tracking-wider block mb-1.5">
                        Teaching History
                      </span>
                      <p className="text-xs text-[#486581] leading-relaxed">
                        {teacher.history}
                      </p>
                    </div>
                  )}

                  {(uniqueLevels.length > 0 || teacher.educationSystem) && (
                    <div className="pt-2">
                      <span className="text-xs font-extrabold text-[#627D98] uppercase tracking-wider block mb-2.5">
                        Education System &amp; Levels
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {teacher.educationSystem && (
                          <span className="px-3.5 py-1.5 rounded-xl bg-[#243B53] text-[#FFB543] text-xs font-bold">
                            {teacher.educationSystem}
                          </span>
                        )}
                        {uniqueLevels.map((lvl) => (
                          <span
                            key={lvl}
                            className="px-3.5 py-1.5 rounded-xl bg-[#EBF1F6] text-[#243B53] text-xs font-bold"
                          >
                            {lvl}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                <section className="inst-detail-reveal lg:col-span-5 p-7 rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col gap-5">
                  <div className="flex items-center gap-2.5">
                    <span className="size-10 rounded-xl bg-[#243B53] text-[#FFB543] flex items-center justify-center">
                      <Calendar className="size-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#243B53]">
                        Weekly Live Availability
                      </h2>
                      <p className="text-xs text-[#627D98]">
                        Sign in as a student to reserve a slot
                      </p>
                    </div>
                  </div>

                  {weeklySchedule.length > 0 ? (
                    <div className="flex flex-col gap-3">
                      {weeklySchedule.map((item) => (
                        <div
                          key={item.day}
                          className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex flex-col gap-2"
                        >
                          <span className="text-xs font-extrabold text-[#243B53]">
                            {item.day}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {item.slots.map((slot, sIdx) => (
                              <span
                                key={slot.id || `${item.day}-${sIdx}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/40 text-[11px] font-bold"
                              >
                                <Clock className="size-3" />
                                {slot.startTime} – {slot.endTime}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-[#FAFBFD] border border-dashed border-[#243B53]/15 text-center text-xs text-[#627D98]">
                      No weekly availability slots configured yet.
                    </div>
                  )}
                </section>
              </div>
            </>
          )}
        </div>
      </main>

      <LandingFooter config={config} />
    </div>
  )
}

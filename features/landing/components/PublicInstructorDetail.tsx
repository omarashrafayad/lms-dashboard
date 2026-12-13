"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Star,
  Users,
  Video,
  Award,
  CheckCircle2,
  Calendar,
  BookOpen,
  Clock,
} from "lucide-react"
import {
  PUBLIC_COURSES,
  PUBLIC_INSTRUCTORS,
  getPublicInstructorById,
} from "../data/publicCatalogData"
import { LandingNavbar } from "./LandingNavbar"
import { LandingFooter } from "./LandingFooter"
import { MagneticWrap } from "../motion/MagneticWrap"
import { gsap, useGSAP, registerGsapPlugins, EASE } from "../motion/gsapConfig"

interface PublicInstructorDetailProps {
  instructorId: string
}

export function PublicInstructorDetail({
  instructorId,
}: PublicInstructorDetailProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const instructor =
    getPublicInstructorById(instructorId) || PUBLIC_INSTRUCTORS[0]

  const instructorCourses = PUBLIC_COURSES.filter(
    (c) => c.instructorId === instructor.id
  )

  useGSAP(
    () => {
      registerGsapPlugins()
      gsap.fromTo(
        ".inst-detail-reveal",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: EASE.editorial,
          clearProps: "transform",
        }
      )
    },
    { scope: containerRef }
  )

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#243B53]"
    >
      <LandingNavbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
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

          {/* Profile Hero Card */}
          <section className="inst-detail-reveal rounded-[2.25rem] bg-gradient-to-br from-[#FFF6E5] via-white to-[#EBF1F6] border border-[#FFB543]/45 p-6 sm:p-10 shadow-lg shadow-[#243B53]/[0.05] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] border-2 border-white shadow-xl bg-[#FFF4DE]">
                <img
                  src={instructor.avatar}
                  alt={instructor.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-xs font-extrabold text-[#243B53] shadow-sm">
                  <Star className="size-3.5 fill-[#FFB543] text-[#FFB543]" />
                  <span>{instructor.rating.toFixed(1)}</span>
                  <span className="text-[#627D98] font-semibold">
                    ({instructor.reviewsCount})
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#243B53] text-[#FFB543] text-xs font-extrabold">
                  {instructor.subject}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/45 text-xs font-bold">
                  {instructor.experienceYears}+ Years Teaching Experience
                </span>
                {instructor.stages.map((st) => (
                  <span
                    key={st}
                    className="px-3 py-1 rounded-full bg-white border border-[#243B53]/12 text-[#334E68] text-xs font-bold"
                  >
                    {st}
                  </span>
                ))}
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight">
                  {instructor.name}
                </h1>
                <p className="text-sm font-semibold text-[#627D98] mt-1">
                  {instructor.title}
                </p>
              </div>

              <p className="text-sm text-[#486581] leading-relaxed">
                {instructor.fullBio}
              </p>

              {/* Key Stats Row */}
              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="p-4 rounded-2xl bg-white border border-[#243B53]/10">
                  <span className="text-xl font-extrabold text-[#0D9488] block">
                    {instructor.studentsCount.toLocaleString()}+
                  </span>
                  <span className="text-[11px] font-semibold text-[#627D98] flex items-center gap-1">
                    <Users className="size-3.5" /> Students Taught
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#243B53]/10">
                  <span className="text-xl font-extrabold text-[#243B53] block">
                    {instructor.sessionsCompleted}+
                  </span>
                  <span className="text-[11px] font-semibold text-[#627D98] flex items-center gap-1">
                    <Video className="size-3.5" /> Live Sessions
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#243B53]/10">
                  <span className="text-xl font-extrabold text-[#D97706] block">
                    {instructor.hourlyRateEgp} EGP
                  </span>
                  <span className="text-[11px] font-semibold text-[#627D98]">
                    Per Live Session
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

          {/* Two-Column Details: Qualifications + Weekly Availability */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="inst-detail-reveal lg:col-span-7 p-7 rounded-3xl bg-white border border-[#243B53]/12 shadow-2xs flex flex-col gap-5">
              <div className="flex items-center gap-2.5">
                <span className="size-10 rounded-xl bg-[#FFF4DE] text-[#D97706] flex items-center justify-center">
                  <Award className="size-5" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-[#243B53]">
                    Academic Credentials &amp; Systems
                  </h2>
                  <p className="text-xs text-[#627D98]">
                    Verified qualifications and tracks supported
                  </p>
                </div>
              </div>

              <ul className="flex flex-col gap-3">
                {instructor.qualifications.map((q) => (
                  <li
                    key={q}
                    className="p-3.5 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex items-start gap-2.5 text-sm font-semibold text-[#243B53]"
                  >
                    <CheckCircle2 className="size-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <span className="text-xs font-extrabold text-[#627D98] uppercase tracking-wider block mb-2.5">
                  Supported Education Systems
                </span>
                <div className="flex flex-wrap gap-2">
                  {instructor.educationSystems.map((sys) => (
                    <span
                      key={sys}
                      className="px-3.5 py-1.5 rounded-xl bg-[#EBF1F6] text-[#243B53] text-xs font-bold"
                    >
                      {sys}
                    </span>
                  ))}
                </div>
              </div>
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

              <div className="flex flex-col gap-3">
                {instructor.availability.map((item) => (
                  <div
                    key={item.day}
                    className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#243B53]/10 flex flex-col gap-2"
                  >
                    <span className="text-xs font-extrabold text-[#243B53]">
                      {item.day}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {item.slots.map((slot) => (
                        <span
                          key={slot}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/40 text-[11px] font-bold"
                        >
                          <Clock className="size-3" />
                          {slot}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Courses by this Instructor */}
          {instructorCourses.length > 0 && (
            <section className="inst-detail-reveal flex flex-col gap-5">
              <h2 className="text-2xl font-extrabold text-[#243B53]">
                Courses Taught by {instructor.name}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {instructorCourses.map((course) => (
                  <Link
                    key={course.id}
                    href={`/explore/courses/${course.id}`}
                    className="group p-6 rounded-3xl bg-white border border-[#243B53]/12 hover:border-[#FFB543] shadow-2xs hover:shadow-lg transition-all flex flex-col sm:flex-row items-center gap-5"
                  >
                    <div className="w-full sm:w-40 aspect-[16/10] rounded-2xl overflow-hidden bg-[#FFF4DE] shrink-0">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                      <span className="text-[11px] font-bold text-[#D97706]">
                        {course.grade} • {course.lessonsCount} Lessons
                      </span>
                      <h3 className="text-base font-extrabold text-[#243B53] group-hover:text-[#D97706] transition-colors">
                        {course.title}
                      </h3>
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-sm font-extrabold text-[#243B53]">
                          {course.priceEgp.toLocaleString()} EGP
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488]">
                          <span>View Course</span>
                          <ArrowRight className="size-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Star,
  Users,
  Video,
  GraduationCap,
} from "lucide-react"
import { PUBLIC_INSTRUCTORS } from "../data/publicCatalogData"
import { LandingNavbar } from "./LandingNavbar"
import { LandingFooter } from "./LandingFooter"
import { gsap, useGSAP, registerGsapPlugins, EASE } from "../motion/gsapConfig"

export function PublicInstructorsDirectory() {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [search, setSearch] = React.useState("")
  const [selectedSubject, setSelectedSubject] = React.useState("All")

  const subjects = React.useMemo(() => {
    const unique = Array.from(new Set(PUBLIC_INSTRUCTORS.map((i) => i.subject)))
    return ["All", ...unique]
  }, [])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return PUBLIC_INSTRUCTORS.filter((inst) => {
      const matchSubject =
        selectedSubject === "All" || inst.subject === selectedSubject
      const matchQuery =
        !q ||
        inst.name.toLowerCase().includes(q) ||
        inst.subject.toLowerCase().includes(q) ||
        inst.title.toLowerCase().includes(q)
      return matchSubject && matchQuery
    })
  }, [search, selectedSubject])

  useGSAP(
    () => {
      registerGsapPlugins()
      gsap.fromTo(
        ".dir-inst-card",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: EASE.editorial,
          clearProps: "transform",
        }
      )
    },
    { scope: containerRef, dependencies: [selectedSubject, search] }
  )

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#243B53]"
    >
      <LandingNavbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
          {/* Top Breadcrumb & Header */}
          <div className="flex flex-col gap-5">
            <Link
              href="/#instructors"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#243B53]/12 hover:border-[#FFB543] text-xs font-bold text-[#243B53] self-start transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Home</span>
            </Link>

            <div className="p-8 sm:p-10 rounded-[2rem] bg-gradient-to-br from-[#FFF6E5] via-white to-[#EBF1F6] border border-[#FFB543]/40 shadow-sm flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="flex flex-col gap-3 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#243B53] text-white text-xs font-bold self-start">
                  <GraduationCap className="size-3.5 text-[#FFB543]" />
                  <span>All Verified Faculty ({PUBLIC_INSTRUCTORS.length})</span>
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight">
                  Meet All Innovation LMS Instructors
                </h1>
                <p className="text-sm text-[#486581] leading-relaxed">
                  Explore subject specialists across National, IGCSE, and
                  American tracks. Select any instructor to view their full
                  profile, courses, and weekly live session slots.
                </p>
              </div>

              <div className="relative w-full lg:w-80">
                <Search className="size-4 text-[#627D98] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search instructor or subject..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-[#243B53]/15 text-xs font-medium text-[#243B53] placeholder:text-[#829AB1] focus:outline-none focus:border-[#FFB543] focus:ring-2 focus:ring-[#FFB543]/20"
                />
              </div>
            </div>
          </div>

          {/* Subject Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {subjects.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedSubject === subj
                    ? "bg-[#243B53] text-white border-[#243B53] shadow-sm"
                    : "bg-white text-[#486581] border-[#243B53]/12 hover:border-[#FFB543] hover:text-[#243B53]"
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          {/* Instructors Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((inst) => (
                <Link
                  key={inst.id}
                  href={`/instructors/${inst.id}`}
                  className="dir-inst-card group rounded-[2rem] bg-white border border-[#243B53]/12 hover:border-[#FFB543] shadow-2xs hover:shadow-xl hover:shadow-[#243B53]/[0.08] transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-[#FFF4DE] overflow-hidden">
                      <img
                        src={inst.avatar}
                        alt={inst.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[10px] font-extrabold text-[#B45309] shadow-xs">
                        {inst.subject}
                      </span>
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#243B53]/90 text-white text-[11px] font-extrabold">
                        <Star className="size-3 fill-[#FFB543] text-[#FFB543]" />
                        {inst.rating.toFixed(1)}
                      </span>
                    </div>

                    <div className="p-6 flex flex-col gap-2.5">
                      <h2 className="text-lg font-extrabold text-[#243B53] group-hover:text-[#D97706] transition-colors">
                        {inst.name}
                      </h2>
                      <p className="text-xs font-semibold text-[#627D98]">
                        {inst.title}
                      </p>
                      <p className="text-xs text-[#486581] leading-relaxed line-clamp-2">
                        {inst.shortBio}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {inst.educationSystems.map((sys) => (
                          <span
                            key={sys}
                            className="px-2.5 py-0.5 rounded-lg bg-[#F0F4F8] text-[#334E68] text-[10px] font-bold"
                          >
                            {sys}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-[#FAFBFD] border-t border-[#243B53]/10 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3 text-[11px] font-bold text-[#486581]">
                      <span className="flex items-center gap-1">
                        <Users className="size-3.5 text-[#0D9488]" />
                        {inst.studentsCount.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Video className="size-3.5 text-[#F59E0B]" />
                        {inst.sessionsCompleted}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-extrabold text-[#D97706]">
                      <span>Profile</span>
                      <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-white border border-dashed border-[#243B53]/20 text-center text-sm text-[#486581]">
              No instructors matched your search criteria.
            </div>
          )}
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}

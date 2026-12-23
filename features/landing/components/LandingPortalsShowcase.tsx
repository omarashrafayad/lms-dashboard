"use client"

import * as React from "react"
import Link from "next/link"
import {
  GraduationCap,
  Video,
  Users,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  BookOpen,
} from "lucide-react"
import {
  gsap,
  ScrollTrigger,
  SplitText,
  useGSAP,
  registerGsapPlugins,
  EASE,
} from "../motion/gsapConfig"
import { MagneticWrap } from "../motion/MagneticWrap"
import type { LandingConfig, LandingPortal } from "../types/landing.types"
import { getLandingIcon, resolveLandingHref } from "../utils/landingHelpers"

interface PortalShowcaseData {
  key: string
  label: string
  tabSubtitle: string
  badge: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  tintBg: string
  tintBorder: string
  badgeClass: string
  highlights: string[]
  ctaText: string
  ctaUrl: string
  previewTitle: string
  previewSubtitle: string
  previewBadge: string
  metrics: { label: string; value: string; accent: string }[]
  listItems: {
    title: string
    meta: string
    status: string
    statusClass: string
  }[]
}

const PORTAL_THEMES = [
  {
    tintBg: "from-[#FFF8EA] to-[#FFEFD0]/70",
    tintBorder: "border-[#FFB543]/50",
    badgeClass: "bg-[#FFB543]/25 text-[#B45309]",
  },
  {
    tintBg: "from-[#F0F4F8] to-[#FFF7E6]/70",
    tintBorder: "border-[#243B53]/20",
    badgeClass: "bg-[#243B53] text-[#FFB543]",
  },
  {
    tintBg: "from-[#FFF8EA] to-[#E6F7F5]/60",
    tintBorder: "border-[#FFB543]/45",
    badgeClass: "bg-[#CCFBF1] text-[#0F766E]",
  },
  {
    tintBg: "from-[#EBF1F6] to-[#FFF7E6]/75",
    tintBorder: "border-[#243B53]/25",
    badgeClass: "bg-[#243B53] text-white",
  },
]

function mapMetricAccent(color?: string | null): string {
  const normalized = (color ?? "").toLowerCase()
  if (normalized === "amber" || normalized === "orange") return "text-[#D97706]"
  if (normalized === "emerald" || normalized === "teal" || normalized === "green")
    return "text-[#0D9488]"
  return "text-[#243B53]"
}

function mapStatusClass(tone?: string | null): string {
  const normalized = (tone ?? "").toLowerCase()
  if (normalized === "amber" || normalized === "orange") {
    return "bg-[#FFF4DE] text-[#B45309] border-[#FFB543]/40"
  }
  if (normalized === "emerald" || normalized === "teal" || normalized === "green") {
    return "bg-[#CCFBF1] text-[#0F766E] border-[#0D9488]/30"
  }
  return "bg-[#EBF1F6] text-[#243B53] border-[#243B53]/20"
}

const DEFAULT_PORTALS: PortalShowcaseData[] = [
  {
    key: "student",
    label: "Student Portal",
    tabSubtitle: "Learning Experience",
    badge: "Learning Experience",
    title: "Everything Students Need to Excel Every Term",
    description:
      "A focused learning hub giving students structured access to courses, subject units, video lessons, downloadable PDFs, timed exams, and live 1-on-1 teacher bookings.",
    icon: GraduationCap,
    ...PORTAL_THEMES[0],
    highlights: [
      "Structured Subjects → Units → Chapters → Lessons navigation",
      "Built-in video player, PDF study guides & interactive quizzes",
      "Timed online exams with instant result analytics & certificates",
      "Direct teacher discovery, live classroom access & subscriptions",
    ],
    ctaText: "Sign In as Student",
    ctaUrl: "/login?role=student",
    previewTitle: "Student Learning Hub",
    previewSubtitle: "Grade 11 • Scientific Track",
    previewBadge: "Live Preview",
    metrics: [
      { label: "Active Courses", value: "6", accent: "text-[#D97706]" },
      { label: "Avg. Score", value: "91.5%", accent: "text-[#0D9488]" },
      { label: "Next Live Class", value: "2:00 PM", accent: "text-[#243B53]" },
    ],
    listItems: [
      {
        title: "Calculus & Derivatives — Lesson 4",
        meta: "Mathematics • 32 min HD video + PDF",
        status: "In Progress",
        statusClass: mapStatusClass("amber"),
      },
      {
        title: "Electromagnetism Midterm Exam",
        meta: "Physics • 60 mins • 40 Marks",
        status: "Upcoming",
        statusClass: mapStatusClass("slate"),
      },
      {
        title: "Organic Chemistry Quiz Result",
        meta: "Dr. Mona Abdelrahman • 36/40",
        status: "90% Passed",
        statusClass: mapStatusClass("emerald"),
      },
    ],
  },
  {
    key: "instructor",
    label: "Instructor Portal",
    tabSubtitle: "Teaching & Live Classes",
    badge: "Teaching & Live Classes",
    title: "Teach Live, Manage Sessions & Track Earnings Effortlessly",
    description:
      "Built for modern educators to launch HD LiveKit classrooms in one click, manage student schedules, publish lessons and exams, and monitor transparent payouts.",
    icon: Video,
    ...PORTAL_THEMES[1],
    highlights: [
      "One-click LiveKit interactive rooms for group & 1-on-1 tutoring",
      "Complete session calendar, availability slots & booking requests",
      "Exam & assignment creation with fast student grading workflows",
      "Real-time earnings dashboard, transaction receipts & dues tracking",
    ],
    ctaText: "Sign In as Instructor",
    ctaUrl: "/login?role=instructor",
    previewTitle: "Instructor Workspace",
    previewSubtitle: "Dr. Tarek El-Sayed • Mathematics",
    previewBadge: "Live Preview",
    metrics: [
      { label: "Upcoming Sessions", value: "8", accent: "text-[#243B53]" },
      { label: "Completed Classes", value: "42", accent: "text-[#0D9488]" },
      { label: "Available Balance", value: "14,200 EGP", accent: "text-[#D97706]" },
    ],
    listItems: [
      {
        title: "Live Revision: Trigonometry Proofs",
        meta: "LiveKit Room • 24 Students Joined",
        status: "LIVE NOW",
        statusClass: mapStatusClass("emerald"),
      },
      {
        title: "1-on-1 Tutoring — Ahmed Mansour",
        meta: "Today • 04:30 PM • 60 mins",
        status: "Scheduled",
        statusClass: mapStatusClass("slate"),
      },
      {
        title: "Session Payout #TXN-9041",
        meta: "Algebra Intensive • Settled",
        status: "+850 EGP",
        statusClass: mapStatusClass("amber"),
      },
    ],
  },
  {
    key: "parent",
    label: "Parent Portal",
    tabSubtitle: "Family Oversight",
    badge: "Family Oversight",
    title: "Stay Connected to Every Child's Progress & Billing",
    description:
      "Give guardians complete peace of mind with a multi-child switcher, subject grade bars, monthly performance trends, exam scorecards, and transparent online invoices.",
    icon: Users,
    ...PORTAL_THEMES[2],
    highlights: [
      "Instant horizontal switcher across all enrolled children",
      "Visual monthly performance trajectories & subject grade bars",
      "Upcoming exam schedules & detailed results with teacher remarks",
      "Tuition summary, payment history & printable invoice settlement",
    ],
    ctaText: "Sign In as Parent",
    ctaUrl: "/login?role=parent",
    previewTitle: "Family Overview",
    previewSubtitle: "3 Enrolled Children • 2025/2026",
    previewBadge: "Live Preview",
    metrics: [
      { label: "Family Avg.", value: "89.8%", accent: "text-[#0D9488]" },
      { label: "Upcoming Exams", value: "6", accent: "text-[#D97706]" },
      { label: "Invoices Paid", value: "74%", accent: "text-[#243B53]" },
    ],
    listItems: [
      {
        title: "Ahmed Mansour — Grade 11",
        meta: "6 Subjects • Top 5% Standing",
        status: "91.5% Avg",
        statusClass: mapStatusClass("emerald"),
      },
      {
        title: "Salma Mansour — Grade 9 IGCSE",
        meta: "5 Subjects • 99% Attendance",
        status: "94.8% Avg",
        statusClass: mapStatusClass("emerald"),
      },
      {
        title: "Invoice #INV-2026-0042",
        meta: "Term 2 Package • Due Dec 20",
        status: "4,500 EGP",
        statusClass: mapStatusClass("amber"),
      },
    ],
  },
  {
    key: "admin",
    label: "Admin Workspace",
    tabSubtitle: "Enterprise Control",
    badge: "Enterprise Control",
    title: "Full Institutional Governance with Granular RBAC",
    description:
      "Orchestrate your entire academy from one command center: manage users, academic stages, curriculum hierarchies, pricing plans, coupons, banners, and staff permissions.",
    icon: ShieldCheck,
    ...PORTAL_THEMES[3],
    highlights: [
      "Granular Role-Based Access Control (RBAC) across every route & action",
      "Complete Reference Data (Stages, Systems, Grades, Terms, Levels)",
      "Subscription plans, transaction logs, promo coupons & teacher dues",
      "Banners, targeted push notifications & full platform analytics",
    ],
    ctaText: "Sign In as Admin",
    ctaUrl: "/login?role=admin",
    previewTitle: "Admin Command Center",
    previewSubtitle: "Super Admin • Full RBAC Access",
    previewBadge: "Live Preview",
    metrics: [
      { label: "Total Users", value: "13,420", accent: "text-[#243B53]" },
      { label: "Active Plans", value: "3,840", accent: "text-[#0D9488]" },
      { label: "Staff Roles", value: "12", accent: "text-[#D97706]" },
    ],
    listItems: [
      {
        title: "Curriculum & Content Library",
        meta: "Subjects, Units, Chapters, Videos & PDFs",
        status: "Managed",
        statusClass: mapStatusClass("slate"),
      },
      {
        title: "Subscriptions & Promo Coupons",
        meta: "Flexible tiers + sibling & seasonal codes",
        status: "Active",
        statusClass: mapStatusClass("emerald"),
      },
      {
        title: "Roles & Permission Matrix",
        meta: "Custom permissions for staff & managers",
        status: "Protected",
        statusClass: mapStatusClass("amber"),
      },
    ],
  },
]

interface LandingPortalsShowcaseProps {
  config?: LandingConfig | null
  portals?: LandingPortal[] | null
}

export function LandingPortalsShowcase({
  config,
  portals,
}: LandingPortalsShowcaseProps = {}) {
  const sectionRef = React.useRef<HTMLElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)

  const portalsList = React.useMemo<PortalShowcaseData[]>(() => {
    const active = (portals ?? [])
      .filter((p) => p.isActive !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    if (active.length === 0) return DEFAULT_PORTALS

    return active.map((p, idx) => {
      const theme = PORTAL_THEMES[idx % PORTAL_THEMES.length]
      return {
        key: p.key || p.id || `portal-${idx}`,
        label: p.tabTitle,
        tabSubtitle: p.tabSubtitle || p.badgeText,
        badge: p.badgeText || p.tabSubtitle,
        title: p.headline,
        description: p.description,
        icon: getLandingIcon(p.icon, GraduationCap),
        ...theme,
        highlights: (p.bullets ?? []).filter(Boolean),
        ctaText:
          p.ctaText?.trim() ||
          `Sign In as ${p.tabTitle.replace(" Portal", "").replace(" Workspace", "")}`,
        ctaUrl: resolveLandingHref(p.ctaUrl, "/login"),
        previewTitle: p.previewTitle,
        previewSubtitle: p.previewSubtitle,
        previewBadge: p.previewBadge?.trim() || "Live Preview",
        metrics: (p.previewMetrics ?? []).map((m) => ({
          label: m.label,
          value: m.value,
          accent: mapMetricAccent(m.color),
        })),
        listItems: (p.previewItems ?? []).map((row) => ({
          title: row.title,
          meta: row.subtitle,
          status: row.statusText,
          statusClass: mapStatusClass(row.statusTone),
        })),
      }
    })
  }, [portals])

  const [activeKey, setActiveKey] = React.useState<string>(
    portalsList[0]?.key || "student"
  )
  const prevKeyRef = React.useRef<string>(portalsList[0]?.key || "student")

  React.useEffect(() => {
    if (!portalsList.some((p) => p.key === activeKey) && portalsList[0]) {
      setActiveKey(portalsList[0].key)
      prevKeyRef.current = portalsList[0].key
    }
  }, [activeKey, portalsList])

  const activePortal =
    portalsList.find((p) => p.key === activeKey) || portalsList[0]
  const ActiveIcon = activePortal.icon

  const sectionBadge =
    config?.portalsBadge?.trim() || "4 Tailored Workspaces"
  const sectionTitle =
    config?.portalsTitle?.trim() ||
    "Purpose-Built Portals for Every Role in Your School"
  const sectionSubtitle =
    config?.portalsSubtitle?.trim() ||
    "Every user logs into a structured workspace engineered around their exact daily workflow—balancing warmth, clarity, and authority."

  useGSAP(
    () => {
      registerGsapPlugins()
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let splitHeading: SplitText | null = null
        if (headingRef.current) {
          splitHeading = SplitText.create(headingRef.current, {
            type: "lines",
            mask: "lines",
          })
        }

        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 88%",
          once: true,
          onEnter: () => {
            const tl = gsap.timeline({ defaults: { ease: EASE.editorial } })

            tl.fromTo(
              ".portals-kicker",
              { y: 14, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.5 }
            )
              .fromTo(
                splitHeading ? splitHeading.lines : headingRef.current,
                { yPercent: 105, opacity: 0 },
                { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08 },
                "-=0.3"
              )
              .fromTo(
                ".portals-lead",
                { y: 14, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.55 },
                "-=0.45"
              )
              .fromTo(
                ".portal-tab-btn",
                { y: 22, opacity: 0, scale: 0.97 },
                {
                  y: 0,
                  opacity: 1,
                  scale: 1,
                  duration: 0.55,
                  stagger: 0.07,
                  clearProps: "transform",
                },
                "-=0.35"
              )
              .fromTo(
                ".portal-stage-shell",
                { y: 28, opacity: 0, scale: 0.985 },
                {
                  y: 0,
                  opacity: 1,
                  scale: 1,
                  duration: 0.75,
                  clearProps: "transform",
                },
                "-=0.3"
              )
          },
        })

        return () => {
          splitHeading?.revert()
        }
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  useGSAP(
    () => {
      if (prevKeyRef.current === activeKey) return
      prevKeyRef.current = activeKey

      if (!stageRef.current) return
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      if (prefersReduced) return

      const tl = gsap.timeline({ defaults: { ease: EASE.editorial } })

      tl.fromTo(
        ".portal-info-stagger",
        { x: -20, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.48,
          stagger: 0.05,
          clearProps: "transform",
        }
      )
        .fromTo(
          ".portal-preview-card",
          { clipPath: "inset(0% 0% 100% 0% round 24px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            duration: 0.65,
            ease: EASE.curtain,
            clearProps: "clipPath",
          },
          0.02
        )
        .fromTo(
          ".portal-metric-tile",
          { y: 14, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: EASE.snap,
            clearProps: "transform",
          },
          0.18
        )
        .fromTo(
          ".portal-row-item",
          { x: 20, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.065,
            clearProps: "transform",
          },
          0.24
        )
    },
    { scope: stageRef, dependencies: [activeKey] }
  )

  return (
    <section
      ref={sectionRef}
      id="portals"
      className="py-16 sm:py-24 bg-[#F7F9FC] border-b border-[#243B53]/10 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8 sm:gap-12">
        {/* Section Header */}
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="portals-kicker inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFF4DE] text-[#B45309] border border-[#FFB543]/50 text-xs font-bold self-start">
            <BookOpen className="size-3.5 text-[#F59E0B]" />
            <span>{sectionBadge}</span>
          </span>
          <h2
            ref={headingRef}
            className="text-2xl sm:text-4xl font-extrabold text-[#243B53] tracking-tight"
          >
            {sectionTitle}
          </h2>
          <p className="portals-lead text-sm sm:text-base text-[#486581] leading-relaxed">
            {sectionSubtitle}
          </p>
        </div>

        {/* Interactive Portal Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {portalsList.map((portal) => {
            const Icon = portal.icon
            const isSelected = portal.key === activePortal.key
            return (
              <button
                key={portal.key}
                type="button"
                onClick={() => setActiveKey(portal.key)}
                className={`portal-tab-btn flex items-center gap-2.5 sm:gap-3.5 p-3 sm:p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "bg-[#243B53] text-white border-[#243B53] shadow-lg shadow-[#243B53]/20 -translate-y-0.5"
                    : "bg-white text-[#334E68] border-[#243B53]/12 hover:border-[#FFB543] hover:bg-[#FFF9EE]"
                }`}
              >
                <span
                  className={`size-8 sm:size-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? "bg-gradient-to-br from-[#FFB543] to-[#F59E0B] text-white shadow-xs"
                      : "bg-[#FFF4DE] text-[#D97706] border border-[#FFB543]/40"
                  }`}
                >
                  <Icon className="size-4 sm:size-5" />
                </span>
                <div className="min-w-0">
                  <span
                    className={`text-xs sm:text-sm font-extrabold block truncate ${
                      isSelected ? "text-white" : "text-[#243B53]"
                    }`}
                  >
                    {portal.label}
                  </span>
                  <span
                    className={`text-[10px] sm:text-[11px] block truncate ${
                      isSelected ? "text-[#BCCCDC]" : "text-[#627D98]"
                    }`}
                  >
                    {portal.tabSubtitle}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        {/* Active Portal Showcase Stage */}
        <div
          ref={stageRef}
          className="portal-stage-shell grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center bg-white rounded-3xl sm:rounded-[2rem] border border-[#243B53]/12 p-4 sm:p-8 lg:p-10 shadow-xl shadow-[#243B53]/[0.05]"
        >
          {/* Left Info */}
          <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-5">
            <div className="portal-info-stagger inline-flex items-center gap-2 text-xs font-bold text-[#B45309] bg-[#FFF4DE] border border-[#FFB543]/45 px-3 py-1 rounded-full self-start">
              <ActiveIcon className="size-3.5 text-[#F59E0B]" />
              <span>{activePortal.badge}</span>
            </div>

            <h3 className="portal-info-stagger text-xl sm:text-3xl font-extrabold text-[#243B53] tracking-tight leading-snug">
              {activePortal.title}
            </h3>

            <p className="portal-info-stagger text-sm text-[#486581] leading-relaxed">
              {activePortal.description}
            </p>

            <ul className="flex flex-col gap-2.5 sm:gap-3 pt-1">
              {activePortal.highlights.map((item) => (
                <li
                  key={item}
                  className="portal-info-stagger flex items-start gap-2.5 text-xs sm:text-sm font-medium text-[#334E68]"
                >
                  <CheckCircle2 className="size-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="portal-info-stagger pt-2">
              <MagneticWrap strength={0.2}>
                <Link
                  href={activePortal.ctaUrl}
                  className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-[#FFB543]/30 transition-all"
                >
                  <span>{activePortal.ctaText}</span>
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </MagneticWrap>
            </div>
          </div>

          {/* Right Live Preview Mockup */}
          <div className="lg:col-span-6">
            <div
              className={`portal-preview-card rounded-2xl sm:rounded-3xl bg-gradient-to-br ${activePortal.tintBg} border ${activePortal.tintBorder} p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#243B53]/10">
                <div className="min-w-0">
                  <h4 className="text-sm font-extrabold text-[#243B53] truncate">
                    {activePortal.previewTitle}
                  </h4>
                  <p className="text-[11px] text-[#486581] truncate">
                    {activePortal.previewSubtitle}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${activePortal.badgeClass}`}
                >
                  {activePortal.previewBadge}
                </span>
              </div>

              {/* Metrics */}
              {activePortal.metrics.length > 0 && (
                <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2.5 sm:gap-3">
                  {activePortal.metrics.map((m) => (
                    <div
                      key={`${m.label}-${m.value}`}
                      className="portal-metric-tile p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/95 border border-white shadow-xs"
                    >
                      <span
                        className={`text-sm sm:text-lg font-extrabold block truncate ${m.accent}`}
                      >
                        {m.value}
                      </span>
                      <span className="text-[10px] font-semibold text-[#627D98] block truncate">
                        {m.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Interactive List */}
              <div className="flex flex-col gap-2 sm:gap-2.5">
                {activePortal.listItems.map((row) => (
                  <div
                    key={`${row.title}-${row.status}`}
                    className="portal-row-item p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/95 border border-white shadow-xs flex flex-col min-[420px]:flex-row min-[420px]:items-center justify-between gap-2 min-[420px]:gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#243B53] truncate">
                        {row.title}
                      </p>
                      <p className="text-[11px] text-[#627D98] truncate">
                        {row.meta}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-xl border text-[10px] font-bold shrink-0 self-start min-[420px]:self-auto ${row.statusClass}`}
                    >
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import {
  Video,
  FileText,
  HelpCircle,
  BookOpen,
  Layers,
  GraduationCap,
  FileCheck2,
  Database,
  CreditCard,
  Ticket,
  Wallet,
  Globe,
  Image as ImageIcon,
  Newspaper,
  Bell,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react"
import { OverviewModulesData } from "../types/overview.types"

interface ModuleLinkChip {
  label: string
  count: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

export interface OverviewModulesHubProps {
  modules?: OverviewModulesData | null
  currency?: string | null
}

function formatPct(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(1)
}

export function OverviewModulesHub({
  modules,
  currency,
}: OverviewModulesHubProps) {
  if (!modules) return null

  const {
    contentLibrary,
    academicAndTaxonomy,
    billingAndPayouts,
    cmsNewsAndRbac,
  } = modules

  const billingCurrency = billingAndPayouts?.currency || currency || "EGP"

  // Dynamic proportions for content library mini bar
  const contentPartsTotal =
    (contentLibrary?.videosCount ?? 0) +
    (contentLibrary?.pdfsAndBooksCount ?? 0) +
    (contentLibrary?.quizzesCount ?? 0) +
    (contentLibrary?.lessonsCount ?? 0)

  const getShare = (n: number) =>
    contentPartsTotal > 0 ? `${Math.round((n / contentPartsTotal) * 100)}%` : "0%"

  const contentChips: ModuleLinkChip[] = [
    {
      label: "HD Videos",
      count: (contentLibrary?.videosCount ?? 0).toLocaleString(),
      href: "/content/videos",
      icon: Video,
    },
    {
      label: "PDFs & Books",
      count: (contentLibrary?.pdfsAndBooksCount ?? 0).toLocaleString(),
      href: "/content/pdfs",
      icon: FileText,
    },
    {
      label: "Quizzes",
      count: (contentLibrary?.quizzesCount ?? 0).toLocaleString(),
      href: "/content/quizzes",
      icon: HelpCircle,
    },
    {
      label: "Lessons",
      count: (contentLibrary?.lessonsCount ?? 0).toLocaleString(),
      href: "/curriculum/lessons",
      icon: BookOpen,
    },
  ]

  const academicChips: ModuleLinkChip[] = [
    {
      label: "Subjects",
      count: (academicAndTaxonomy?.subjectsCount ?? 0).toLocaleString(),
      href: "/curriculum",
      icon: Layers,
    },
    {
      label: "Courses",
      count: (academicAndTaxonomy?.coursesCount ?? 0).toLocaleString(),
      href: "/courses",
      icon: GraduationCap,
    },
    {
      label: "Smart Exams",
      count: (academicAndTaxonomy?.smartExamsCount ?? 0).toLocaleString(),
      href: "/academic/exams",
      icon: FileCheck2,
    },
    {
      label: "Ref. Data",
      count: `${(academicAndTaxonomy?.referenceDataSetsCount ?? 0).toLocaleString()} Sets`,
      href: "/reference-data/academic-stages",
      icon: Database,
    },
  ]

  const financeChips: ModuleLinkChip[] = [
    {
      label: "Subscribers",
      count: (billingAndPayouts?.subscribersCount ?? 0).toLocaleString(),
      href: "/subscriptions",
      icon: CreditCard,
    },
    {
      label: "Teacher Dues (MTD)",
      count: `${(billingAndPayouts?.teacherDuesMtd ?? 0).toLocaleString()} ${billingCurrency}`,
      href: "/teacher/dues",
      icon: Wallet,
    },
    {
      label: "Active Coupons",
      count: (billingAndPayouts?.activeCouponsCount ?? 0).toLocaleString(),
      href: "/coupons",
      icon: Ticket,
    },
  ]

  const platformChips: ModuleLinkChip[] = [
    {
      label: "Landing CMS",
      count: cmsNewsAndRbac?.landingCmsStatus?.trim() || "—",
      href: "/landing-cms",
      icon: Globe,
    },
    {
      label: "Banners",
      count: (cmsNewsAndRbac?.bannersCount ?? 0).toLocaleString(),
      href: "/banners",
      icon: ImageIcon,
    },
    {
      label: "News",
      count: (cmsNewsAndRbac?.newsCount ?? 0).toLocaleString(),
      href: "/news",
      icon: Newspaper,
    },
    {
      label: "Alerts",
      count: (cmsNewsAndRbac?.alertsCount ?? 0).toLocaleString(),
      href: "/notifications",
      icon: Bell,
    },
    {
      label: "RBAC Roles",
      count: (cmsNewsAndRbac?.rbacRolesCount ?? 0).toLocaleString(),
      href: "/roles",
      icon: ShieldCheck,
    },
  ]

  const completionPct = Math.min(
    100,
    Math.max(0, academicAndTaxonomy?.curriculumCompletionPercent ?? 0)
  )

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#243B53]">
            LMS Ecosystem Modules
          </h2>
          <p className="text-xs text-zinc-400">
            Live snapshot across content, curricula, billing, CMS &amp; security
          </p>
        </div>
        <Link
          href="/reference-data/academic-stages"
          className="text-xs font-semibold text-[#D97706] hover:text-[#B45309] inline-flex items-center gap-1"
        >
          <span>System Configuration</span>
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Content Library */}
        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D97706]">
                Content Engine
              </span>
              <h3 className="text-sm font-bold text-[#243B53] mt-0.5">
                Content Library
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-[#B45309] border border-amber-200/70 text-[10px] font-extrabold tabular-nums">
              {(contentLibrary?.totalAssets ?? 0).toLocaleString()} Assets
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="w-full h-2 rounded-full overflow-hidden flex gap-0.5 bg-zinc-100">
              {contentPartsTotal > 0 && (
                <>
                  <div
                    className="h-full bg-[#243B53]"
                    style={{ width: getShare(contentLibrary?.videosCount ?? 0) }}
                  />
                  <div
                    className="h-full bg-[#F59E0B]"
                    style={{
                      width: getShare(contentLibrary?.pdfsAndBooksCount ?? 0),
                    }}
                  />
                  <div
                    className="h-full bg-[#0D9488]"
                    style={{ width: getShare(contentLibrary?.quizzesCount ?? 0) }}
                  />
                  <div
                    className="h-full bg-[#FFB543]"
                    style={{ width: getShare(contentLibrary?.lessonsCount ?? 0) }}
                  />
                </>
              )}
            </div>
            <span className="text-[10px] text-zinc-400 tabular-nums">
              {formatPct(contentLibrary?.activePercent ?? 0)}% active content
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {contentChips.map((chip) => {
              const Icon = chip.icon
              return (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="p-2.5 rounded-xl bg-zinc-50/80 hover:bg-[#FFF9EE] border border-zinc-100 hover:border-[#FFB543]/50 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="size-3.5 text-[#243B53] group-hover:text-[#D97706]" />
                    <span className="text-xs font-extrabold text-[#243B53] tabular-nums">
                      {chip.count}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-zinc-500 block truncate mt-1">
                    {chip.label}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Card 2: Academic & Taxonomy */}
        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#243B53]">
                Curriculum Tree
              </span>
              <h3 className="text-sm font-bold text-[#243B53] mt-0.5">
                Academic &amp; Taxonomy
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#243B53]/8 text-[#243B53] border border-[#243B53]/15 text-[10px] font-extrabold tabular-nums">
              {(academicAndTaxonomy?.stagesCount ?? 0).toLocaleString()} Stages
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-500">Curriculum Completion</span>
              <span className="font-extrabold text-[#243B53] tabular-nums">
                {formatPct(completionPct)}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#243B53] to-[#3B5D80] transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {academicChips.map((chip) => {
              const Icon = chip.icon
              return (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="p-2.5 rounded-xl bg-zinc-50/80 hover:bg-[#F0F4F8] border border-zinc-100 hover:border-[#243B53]/30 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="size-3.5 text-[#D97706]" />
                    <span className="text-xs font-extrabold text-[#243B53] tabular-nums">
                      {chip.count}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-zinc-500 block truncate mt-1">
                    {chip.label}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Card 3: Billing & Payouts */}
        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0D9488]">
                Financial Suite
              </span>
              <h3 className="text-sm font-bold text-[#243B53] mt-0.5">
                Billing &amp; Payouts
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200/70 text-[10px] font-extrabold tabular-nums">
              {formatPct(billingAndPayouts?.paidPercent ?? 0)}% Paid
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-zinc-100 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <span className="text-[10px] text-zinc-400 block truncate">
                Collected (MTD)
              </span>
              <span className="font-extrabold text-[#243B53] tabular-nums block truncate">
                {(billingAndPayouts?.collectedRevenueMtd ?? 0).toLocaleString()}{" "}
                {billingCurrency}
              </span>
            </div>
            <div className="text-right min-w-0">
              <span className="text-[10px] text-zinc-400 block truncate">
                Pending ({billingAndPayouts?.pendingInvoicesCount ?? 0})
              </span>
              <span className="font-extrabold text-[#D97706] tabular-nums block truncate">
                {(billingAndPayouts?.pendingInvoicesAmount ?? 0).toLocaleString()}{" "}
                {billingCurrency}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {financeChips.map((chip) => {
              const Icon = chip.icon
              return (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="px-3 py-2 rounded-xl bg-zinc-50/80 hover:bg-[#FFF9EE] border border-zinc-100 hover:border-[#FFB543]/50 transition-all flex items-center justify-between gap-2 group"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-zinc-600 group-hover:text-[#243B53] truncate">
                    <Icon className="size-3.5 text-[#F59E0B] shrink-0" />
                    <span className="truncate">{chip.label}</span>
                  </span>
                  <span className="text-xs font-extrabold text-[#243B53] tabular-nums shrink-0">
                    {chip.count}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Card 4: CMS, News & RBAC */}
        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D97706]">
                Growth &amp; Control
              </span>
              <h3 className="text-sm font-bold text-[#243B53] mt-0.5">
                CMS, News &amp; RBAC
              </h3>
            </div>
            {cmsNewsAndRbac?.landingCmsStatus && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-extrabold">
                {cmsNewsAndRbac.landingCmsStatus}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            {platformChips.map((chip) => {
              const Icon = chip.icon
              return (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="px-3 py-1.5 rounded-xl hover:bg-zinc-50 border border-transparent hover:border-zinc-200/80 transition-all flex items-center justify-between group"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-zinc-600 group-hover:text-[#243B53]">
                    <Icon className="size-3.5 text-[#243B53] group-hover:text-[#F59E0B]" />
                    {chip.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-zinc-100 text-[10px] font-bold text-[#243B53] tabular-nums">
                    {chip.count}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

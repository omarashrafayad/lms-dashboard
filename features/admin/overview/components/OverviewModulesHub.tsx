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

interface ModuleLinkChip {
  label: string
  count: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

export function OverviewModulesHub() {
  const contentChips: ModuleLinkChip[] = [
    { label: "HD Videos", count: "1,420", href: "/content/videos", icon: Video },
    { label: "PDFs & Books", count: "685", href: "/content/pdfs", icon: FileText },
    { label: "Quizzes", count: "390", href: "/content/quizzes", icon: HelpCircle },
    { label: "Lessons", count: "1,890", href: "/curriculum/lessons", icon: BookOpen },
  ]

  const academicChips: ModuleLinkChip[] = [
    { label: "Subjects", count: "28", href: "/curriculum", icon: Layers },
    { label: "Courses", count: "64", href: "/courses", icon: GraduationCap },
    { label: "Smart Exams", count: "148", href: "/academic/exams", icon: FileCheck2 },
    { label: "Ref. Data", count: "7 Sets", href: "/reference-data/academic-stages", icon: Database },
  ]

  const financeChips: ModuleLinkChip[] = [
    { label: "Subscribers", count: "3,890", href: "/subscriptions", icon: CreditCard },
    { label: "Teacher Dues", count: "64.8K EGP", href: "/teacher/dues", icon: Wallet },
    { label: "Active Coupons", count: "18", href: "/coupons", icon: Ticket },
  ]

  const platformChips: ModuleLinkChip[] = [
    { label: "Landing CMS", count: "Live", href: "/landing-cms", icon: Globe },
    { label: "Banners", count: "6", href: "/banners", icon: ImageIcon },
    { label: "News", count: "14", href: "/news", icon: Newspaper },
    { label: "Alerts", count: "8.4K", href: "/notifications", icon: Bell },
    { label: "RBAC Roles", count: "12", href: "/roles", icon: ShieldCheck },
  ]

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
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-[#B45309] border border-amber-200/70 text-[10px] font-extrabold">
              4,385 Assets
            </span>
          </div>

          {/* Content Mix Mini Bar */}
          <div className="flex flex-col gap-1.5">
            <div className="w-full h-2 rounded-full overflow-hidden flex gap-0.5 bg-zinc-100">
              <div className="h-full bg-[#243B53] w-[38%]" />
              <div className="h-full bg-[#F59E0B] w-[32%]" />
              <div className="h-full bg-[#0D9488] w-[18%]" />
              <div className="h-full bg-[#FFB543] w-[12%]" />
            </div>
            <span className="text-[10px] text-zinc-400">
              92% active • Offline-ready videos &amp; PDFs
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

        {/* Card 2: Academic & Reference Data */}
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
            <span className="px-2.5 py-1 rounded-full bg-[#243B53]/8 text-[#243B53] border border-[#243B53]/15 text-[10px] font-extrabold">
              4 Stages
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-500">Curriculum Completion</span>
              <span className="font-extrabold text-[#243B53]">96%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
              <div className="h-full w-[96%] rounded-full bg-gradient-to-r from-[#243B53] to-[#3B5D80]" />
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

        {/* Card 3: Billing, Teacher Dues & Coupons */}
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
            <span className="px-2.5 py-1 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200/70 text-[10px] font-extrabold">
              94.2% Paid
            </span>
          </div>

          {/* Collection vs Pending Meter */}
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-zinc-100 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] text-zinc-400 block">
                Settled Payouts (MTD)
              </span>
              <span className="font-extrabold text-[#243B53] tabular-nums">
                182,400 EGP
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-zinc-400 block">
                Pending Invoices
              </span>
              <span className="font-extrabold text-[#D97706] tabular-nums">
                42 Open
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
                  className="px-3 py-2 rounded-xl bg-zinc-50/80 hover:bg-[#FFF9EE] border border-zinc-100 hover:border-[#FFB543]/50 transition-all flex items-center justify-between group"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-zinc-600 group-hover:text-[#243B53]">
                    <Icon className="size-3.5 text-[#F59E0B]" />
                    {chip.label}
                  </span>
                  <span className="text-xs font-extrabold text-[#243B53] tabular-nums">
                    {chip.count}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Card 4: Engagement, CMS & RBAC */}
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
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-extrabold">
              Protected
            </span>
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

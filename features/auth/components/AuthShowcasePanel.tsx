"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react"
import { AuthMode, RegisterRoleOption } from "../types/auth.types"
import { cn } from "@/lib/utils"

interface ShowcaseContent {
  image: string
  badge: string
  headline: string
  subtitle: string
  bullets: string[]
}

const SHOWCASE_MAP: Record<string, ShowcaseContent> = {
  login: {
    image: "/landing-hero.jpg",
    badge: "Unified Multi-Portal LMS",
    headline: "Welcome Back to Innovation LMS",
    subtitle:
      "Sign in to access your personalized workspace — HD LiveKit classrooms, structured curricula, smart exams, and live progress analytics.",
    bullets: [
      "Automatic role routing for Student, Teacher, Parent & Admin",
      "HD LiveKit interactive classrooms built directly in browser",
      "Real-time exam grades, attendance & family reports",
    ],
  },
  register: {
    image: "/landing-hero.jpg",
    badge: "Join Innovation LMS",
    headline: "Start Your Smart Learning Journey",
    subtitle:
      "Choose your portal role and create your account in seconds. Every workspace is purposefully crafted around your daily academic flow.",
    bullets: [
      "Dedicated portals for Students, Instructors & Parents",
      "Structured National, IGCSE & American tracks",
      "Instant access right after signing in",
    ],
  },
  student: {
    image: "/landing-hero-4.jpg",
    badge: "Student Portal",
    headline: "Master Every Subject With Clarity",
    subtitle:
      "Unlock structured subjects, HD video lessons, downloadable PDF study packs, timed online exams, and 1-on-1 live teacher sessions.",
    bullets: [
      "Organized Subjects → Units → Chapters → Lessons",
      "Auto-graded quizzes, exams & instant certificates",
      "Book live tutoring sessions with top instructors",
    ],
  },
  teacher: {
    image: "/landing-hero-2.jpg",
    badge: "Instructor Portal",
    headline: "Teach Live & Inspire Every Learner",
    subtitle:
      "Launch interactive LiveKit classrooms in one click, manage weekly availability slots, publish lessons, and grow your academic impact.",
    bullets: [
      "Flexible weekly availability slots & session calendar",
      "One-click HD LiveKit rooms for group & 1-on-1 classes",
      "Verified faculty profile showcased to students",
    ],
  },
  parent: {
    image: "/landing-hero-3.jpg",
    badge: "Parent Portal",
    headline: "Stay Connected to Every Milestone",
    subtitle:
      "Link your enrolled children using their student code or create new student accounts while monitoring grades, exams, and teacher feedback.",
    bullets: [
      "Instant multi-child switcher from a single login",
      "Real-time exam scorecards & subject progress bars",
      "Direct visibility into schedules & instructor remarks",
    ],
  },
}

export interface AuthShowcasePanelProps {
  mode: AuthMode
  selectedRole: RegisterRoleOption | null
  onSwitchMode: (nextMode: AuthMode) => void
}

export function AuthShowcasePanel({
  mode,
  selectedRole,
  onSwitchMode,
}: AuthShowcasePanelProps) {
  const isRegister = mode === "register"
  const contentKey = isRegister ? selectedRole || "register" : "login"
  const content = SHOWCASE_MAP[contentKey] || SHOWCASE_MAP.login

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1A2F45] text-white flex flex-col justify-between p-8 xl:p-11 select-none">
      {/* Dynamic Crossfading Background Photo */}
      <AnimatePresence mode="sync">
        <motion.div
          key={content.image}
          initial={{ opacity: 0, scale: 1.07 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 z-0"
        >
          <Image
            src={content.image}
            alt={content.headline}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {/* Rich Navy + Warm Amber Gradient Overlay (Zero Black) */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#1C3248]/92 via-[#243B53]/84 to-[#1B3147]/92" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_18%,rgba(255,181,67,0.28),transparent_48%)]" />
        </motion.div>
      </AnimatePresence>

      {/* Translucent 3D-like Floating Spheres (Liquid Aesthetic) */}
      <motion.div
        animate={{
          y: [0, -14, 0],
          x: [0, 8, 0],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-14 -left-12 size-56 rounded-full bg-gradient-to-tr from-[#FFB543]/30 via-[#FFB543]/10 to-white/10 border border-white/15 backdrop-blur-xs z-[1]"
      />
      <motion.div
        animate={{
          y: [0, 12, 0],
          x: [0, -10, 0],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-16 right-10 size-28 rounded-full bg-gradient-to-br from-white/16 to-[#FFB543]/15 border border-white/15 z-[1]"
      />
      <div className="pointer-events-none absolute bottom-24 right-16 size-16 rounded-full bg-[#FFB543]/20 border border-[#FFB543]/30 blur-[1px] z-[1]" />

      {/* Organic Curved Liquid Edge SVG that smoothly flips side during Login <-> Register swap */}
      <motion.svg
        viewBox="0 0 90 800"
        preserveAspectRatio="none"
        aria-hidden="true"
        animate={{
          opacity: 1,
        }}
        className={cn(
          "pointer-events-none hidden lg:block absolute inset-y-0 h-full w-14 xl:w-16 z-20 text-white transition-all duration-700",
          isRegister ? "-left-[1px] rotate-180" : "-right-[1px]"
        )}
      >
        <path
          fill="currentColor"
          d="M90,0 L90,800 L42,800 C5,690 68,575 34,440 C4,315 62,175 18,0 Z"
        />
      </motion.svg>

      {/* Top Row: Brand Logo */}
      <div
        className={cn(
          "relative z-10 flex items-center justify-between gap-3",
          isRegister ? "lg:pl-10" : "lg:pr-10"
        )}
      >
        <Link href="/" className="inline-flex items-center gap-3 group">
          <div className="size-11 rounded-2xl bg-white p-1.5 shadow-md border-2 border-[#FFB543]/60 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Image
              src="/INNOVATION LOGO.png"
              alt="Innovation LMS"
              width={36}
              height={36}
              priority
              className="h-full w-auto object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base tracking-tight text-white leading-none">
              Innovation LMS
            </span>
            <span className="text-[11px] font-semibold text-[#FFD27D] mt-0.5">
              Smart Education Ecosystem
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="text-[11px] font-bold text-slate-200/85 hover:text-[#FFB543] transition-colors px-3 py-1.5 rounded-xl bg-white/10 border border-white/15"
        >
          Home
        </Link>
      </div>

      {/* Middle Row: Dynamic Animated Copy */}
      <div
        className={cn(
          "relative z-10 my-auto py-8",
          isRegister ? "lg:pl-10" : "lg:pr-10"
        )}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={contentKey}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5"
          >
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFB543]/20 border border-[#FFB543]/40 text-[#FFD27D] text-xs font-bold self-start">
              <Sparkles className="size-3.5 text-[#FFB543]" />
              {content.badge}
            </span>

            <h2 className="text-3xl xl:text-[34px] font-extrabold leading-[1.16] tracking-tight text-white">
              {content.headline}
            </h2>

            <p className="text-xs xl:text-sm text-slate-200/90 leading-relaxed max-w-md">
              {content.subtitle}
            </p>

            <ul className="flex flex-col gap-2.5 pt-1">
              {content.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2.5 text-xs font-medium text-slate-100/95"
                >
                  <CheckCircle2 className="size-4 text-[#FFB543] shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Row: Mode Switcher Card */}
      <div
        className={cn(
          "relative z-10",
          isRegister ? "lg:pl-10" : "lg:pr-10"
        )}
      >
        <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-slate-200/80 block">
              {isRegister ? "Already have an account?" : "New to Innovation LMS?"}
            </span>
            <span className="text-sm font-extrabold text-white block">
              {isRegister ? "Sign in to your portal" : "Create your account now"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSwitchMode(isRegister ? "login" : "register")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-extrabold text-xs shadow-md shadow-[#F59E0B]/30 transition-all cursor-pointer active:scale-95 shrink-0"
          >
            {isRegister ? (
              <>
                <ArrowLeft className="size-3.5" />
                <span>Sign In</span>
              </>
            ) : (
              <>
                <span>Register</span>
                <ArrowRight className="size-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

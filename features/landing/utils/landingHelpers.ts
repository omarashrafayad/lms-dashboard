import type * as React from "react"
import {
  Video,
  GraduationCap,
  ShieldCheck,
  Shield,
  CreditCard,
  BarChart3,
  BookOpen,
  FileCheck,
  Users,
  Award,
  Bell,
  Calendar,
  Layers,
  UserCheck,
  Radio,
  TrendingUp,
  Sparkles,
  Compass,
  Clock,
  CheckCircle2,
  Globe,
  Laptop,
  Star,
} from "lucide-react"
import type {
  LandingCourse,
  LandingInstructor,
} from "../types/landing.types"
import {
  PUBLIC_COURSES,
  PUBLIC_INSTRUCTORS,
  type PublicCourse,
  type PublicInstructor,
} from "../data/publicCatalogData"

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  video: Video,
  "graduation-cap": GraduationCap,
  "shield-check": ShieldCheck,
  shield: Shield,
  "credit-card": CreditCard,
  "bar-chart": BarChart3,
  "bar-chart-3": BarChart3,
  "book-open": BookOpen,
  "file-check": FileCheck,
  users: Users,
  award: Award,
  bell: Bell,
  calendar: Calendar,
  layers: Layers,
  "user-check": UserCheck,
  radio: Radio,
  "trending-up": TrendingUp,
  sparkles: Sparkles,
  compass: Compass,
  clock: Clock,
  "check-circle": CheckCircle2,
  globe: Globe,
  laptop: Laptop,
  star: Star,
}

export function getLandingIcon(
  iconName?: string | null,
  fallback: React.ComponentType<{ className?: string }> = Sparkles
): React.ComponentType<{ className?: string }> {
  if (!iconName) return fallback
  const normalized = iconName.trim().toLowerCase().replace(/_/g, "-")
  return ICON_MAP[normalized] || fallback
}

export function resolveLandingHref(
  url?: string | null,
  fallback = "/login"
): string {
  if (!url || !url.trim()) return fallback
  const trimmed = url.trim()
  // Map /register to /login since /login is the unified auth route in this app
  if (trimmed === "/register" || trimmed.startsWith("/register?")) {
    return "/login"
  }
  return trimmed
}

export function parseStatValue(raw: string): {
  prefix: string
  target: number | null
  suffix: string
  decimals: number
  display: string
} {
  const display = (raw ?? "").trim()
  const match = display.match(/^([^0-9.-]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/)
  if (!match) {
    return { prefix: "", target: null, suffix: "", decimals: 0, display }
  }
  const prefix = match[1] || ""
  const numericStr = match[2].replace(/,/g, "")
  const suffix = match[3] || ""
  const target = Number.parseFloat(numericStr)
  if (!Number.isFinite(target)) {
    return { prefix: "", target: null, suffix: "", decimals: 0, display }
  }
  const decimalPart = numericStr.split(".")[1]
  const decimals = decimalPart ? decimalPart.length : 0
  return { prefix, target, suffix, decimals, display }
}

const FALLBACK_AVATARS = [
  "/landing-hero-2.jpg",
  "/landing-hero.jpg",
  "/landing-hero-3.jpg",
  "/landing-hero-4.jpg",
]

const FALLBACK_COURSE_COVERS = [
  "/landing-hero-4.jpg",
  "/landing-hero-2.jpg",
  "/landing-hero.jpg",
  "/landing-hero-3.jpg",
]

export interface LandingInstructorView extends PublicInstructor {
  email?: string | null
  phoneNumber?: string | null
  availabilityStatus: string
  availabilitySlotsCount: number
  isFromApi: boolean
  specializationsList: {
    subjectName: string
    teachingLevelName: string
    academicStageName: string
  }[]
}

export interface LandingCourseView extends PublicCourse {
  instructionLanguage: string
  targetAudience: string
  prerequisites: string
  status: string
  isFromApi: boolean
}

export function mapApiInstructorsToView(
  apiInstructors?: LandingInstructor[] | null
): LandingInstructorView[] {
  const active = (apiInstructors ?? []).filter((i) => i.isActive !== false)
  if (active.length === 0) {
    return PUBLIC_INSTRUCTORS.map((inst) => ({
      ...inst,
      availabilityStatus: "Available",
      availabilitySlotsCount: inst.availability.reduce(
        (acc, d) => acc + d.slots.length,
        0
      ),
      isFromApi: false,
      specializationsList: inst.stages.map((stage) => ({
        subjectName: inst.subject,
        teachingLevelName: inst.educationSystems[0] || "Standard",
        academicStageName: stage,
      })),
    }))
  }

  const tones: ("orange" | "navy" | "teal")[] = ["orange", "navy", "teal"]

  return active.map((item, idx) => {
    const template = PUBLIC_INSTRUCTORS[idx % PUBLIC_INSTRUCTORS.length]
    const specs = (item.specializations ?? []).map((s) => ({
      subjectName: s.subjectName?.trim() || item.subjectName?.trim() || "General Subject",
      teachingLevelName: s.teachingLevelName?.trim() || "All Levels",
      academicStageName: s.academicStageName?.trim() || "All Stages",
    }))

    const subject =
      item.subjectName?.trim() ||
      specs.find((s) => s.subjectName && s.subjectName !== "General Subject")
        ?.subjectName ||
      item.title?.replace(/\s*teacher$/i, "").trim() ||
      "Subject Specialist"

    const uniqueStages = Array.from(
      new Set(specs.map((s) => s.academicStageName).filter(Boolean))
    )
    const uniqueLevels = Array.from(
      new Set(specs.map((s) => s.teachingLevelName).filter(Boolean))
    )

    const stages = uniqueStages.length > 0 ? uniqueStages : template.stages
    const educationSystems =
      uniqueLevels.length > 0 ? uniqueLevels : template.educationSystems

    const statusLabel = item.availabilityStatus?.trim() || "Available"
    const slotsCount =
      typeof item.availabilitySlotsCount === "number"
        ? item.availabilitySlotsCount
        : 0

    const derivedShortBio =
      specs.length > 0
        ? `Verified ${subject} instructor covering ${stages.join(", ")} (${educationSystems.join(", ")}) with interactive LiveKit sessions.`
        : template.shortBio

    const derivedFullBio =
      specs.length > 0
        ? `${item.fullName} is a verified ${item.title || "instructor"} specializing in ${subject} for ${stages.join(", ")} across ${educationSystems.join(", ")} levels. Currently ${statusLabel.toLowerCase()} with ${slotsCount} weekly live session slot${slotsCount === 1 ? "" : "s"}.`
        : template.fullBio

    const qualifications =
      specs.length > 0
        ? Array.from(
            new Set(
              specs.map(
                (s) =>
                  `${s.subjectName} — ${s.academicStageName} (${s.teachingLevelName} Level)`
              )
            )
          )
        : template.qualifications

    return {
      id: item.id,
      name: item.fullName?.trim() || template.name,
      title: item.title?.trim() || template.title,
      subject,
      educationSystems,
      stages,
      experienceYears: template.experienceYears,
      rating: template.rating,
      reviewsCount: template.reviewsCount,
      studentsCount: template.studentsCount,
      sessionsCompleted: template.sessionsCompleted,
      hourlyRateEgp: template.hourlyRateEgp,
      avatar:
        item.profilePhotoUrl && item.profilePhotoUrl.trim()
          ? item.profilePhotoUrl.trim()
          : FALLBACK_AVATARS[idx % FALLBACK_AVATARS.length],
      accentTone: tones[idx % tones.length],
      shortBio: derivedShortBio,
      fullBio: derivedFullBio,
      qualifications,
      availability: template.availability,
      featuredCourseIds: [],
      email: item.email,
      phoneNumber: item.phoneNumber,
      availabilityStatus: statusLabel,
      availabilitySlotsCount: slotsCount,
      isFromApi: true,
      specializationsList: specs,
    }
  })
}

export function mapApiCoursesToView(
  apiCourses?: LandingCourse[] | null
): LandingCourseView[] {
  const sorted = [...(apiCourses ?? [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  )

  if (sorted.length === 0) {
    return PUBLIC_COURSES.map((c) => ({
      ...c,
      instructionLanguage: "English",
      targetAudience: c.grade,
      prerequisites: "None",
      status: "Published",
      isFromApi: false,
    }))
  }

  const tones: ("orange" | "navy" | "teal")[] = ["orange", "navy", "teal"]

  return sorted.map((item, idx) => {
    const template = PUBLIC_COURSES[idx % PUBLIC_COURSES.length]
    const category = item.category?.trim() || template.subject
    const levelText = item.difficultyLevel?.trim() || template.level
    const audience = item.targetAudience?.trim() || template.grade
    const language = item.instructionLanguage?.trim() || "English"
    const prerequisites = item.prerequisites?.trim() || "None"
    const description = item.description?.trim() || template.shortDescription

    return {
      id: item.id,
      title: item.name?.trim() || template.title,
      subject: category,
      stage: levelText,
      grade: audience,
      educationSystem: language,
      instructorId: "",
      instructorName: item.leadInstructor?.trim() || template.instructorName,
      instructorTitle: `${category} Instructor`,
      rating: template.rating,
      studentsEnrolled: template.studentsEnrolled,
      lessonsCount: template.lessonsCount,
      durationHours:
        typeof item.estimatedDurationHours === "number" &&
        item.estimatedDurationHours > 0
          ? item.estimatedDurationHours
          : template.durationHours,
      priceEgp: template.priceEgp,
      originalPriceEgp: template.originalPriceEgp,
      level: levelText as PublicCourse["level"],
      thumbnail:
        item.coverImageUrl && item.coverImageUrl.trim()
          ? item.coverImageUrl.trim()
          : FALLBACK_COURSE_COVERS[idx % FALLBACK_COURSE_COVERS.length],
      accentTone: tones[idx % tones.length],
      shortDescription: description,
      fullDescription: description,
      whatYouWillLearn: template.whatYouWillLearn,
      curriculum: template.curriculum,
      instructionLanguage: language,
      targetAudience: audience,
      prerequisites,
      status: item.status?.trim() || "Published",
      isFromApi: true,
    }
  })
}

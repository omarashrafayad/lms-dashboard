import type { Metadata } from "next"
import { LandingPage } from "@/features/landing/template/LandingPage"

export const metadata: Metadata = {
  title: "Innovation LMS | Unified Platform for Students, Teachers, Parents & Admins",
  description:
    "All-in-one multi-portal Learning Management System featuring LiveKit interactive classrooms, structured curricula, smart exams, parent tracking, and tuition billing.",
}

export default function HomePage() {
  return <LandingPage />
}

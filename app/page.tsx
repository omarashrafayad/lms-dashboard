import type { Metadata } from "next"
import { LandingPage } from "@/features/landing/template/LandingPage"
import { getServerLandingData } from "@/features/landing/api/landingServerApi"

export async function generateMetadata(): Promise<Metadata> {
  const data = await getServerLandingData()
  return {
    title:
      "Innovation LMS | Unified Platform for Students, Teachers, Parents & Admins",
    description:
      data?.config?.footerDescription?.trim() ||
      "All-in-one multi-portal Learning Management System featuring LiveKit interactive classrooms, structured curricula, smart exams, parent tracking, and tuition billing.",
  }
}

export default async function HomePage() {
  const initialData = await getServerLandingData()
  return <LandingPage initialData={initialData} />
}

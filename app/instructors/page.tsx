import type { Metadata } from "next"
import { PublicInstructorsDirectory } from "@/features/landing/components/PublicInstructorsDirectory"
import {
  getServerLandingData,
  getServerTeachersPage,
} from "@/features/landing/api/landingServerApi"

export async function generateMetadata(): Promise<Metadata> {
  const data = await getServerLandingData()
  return {
    title: data?.config?.instructorsAllPageTitle?.trim()
      ? `${data.config.instructorsAllPageTitle.trim()} | Innovation LMS`
      : "All Instructors | Innovation LMS",
    description:
      data?.config?.instructorsAllPageSubtitle?.trim() ||
      "Explore verified Innovation LMS instructors across National, IGCSE, and American curricula.",
  }
}

export default async function InstructorsPage() {
  const [initialData, initialTeachersPage] = await Promise.all([
    getServerLandingData(),
    getServerTeachersPage(1, 9),
  ])
  return (
    <PublicInstructorsDirectory
      initialData={initialData}
      initialTeachersPage={initialTeachersPage}
    />
  )
}

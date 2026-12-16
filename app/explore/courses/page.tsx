import type { Metadata } from "next"
import { PublicCoursesDirectory } from "@/features/landing/components/PublicCoursesDirectory"
import {
  getServerCoursesPage,
  getServerLandingData,
} from "@/features/landing/api/landingServerApi"

export async function generateMetadata(): Promise<Metadata> {
  const data = await getServerLandingData()
  return {
    title: data?.config?.coursesAllPageTitle?.trim()
      ? `${data.config.coursesAllPageTitle.trim()} | Innovation LMS`
      : "Explore Courses | Innovation LMS",
    description:
      data?.config?.coursesAllPageSubtitle?.trim() ||
      "Browse structured LMS courses with HD videos, downloadable PDFs, and timed exams.",
  }
}

export default async function ExploreCoursesPage() {
  const [initialData, initialCoursesPage] = await Promise.all([
    getServerLandingData(),
    getServerCoursesPage(1, 9),
  ])
  return (
    <PublicCoursesDirectory
      initialData={initialData}
      initialCoursesPage={initialCoursesPage}
    />
  )
}

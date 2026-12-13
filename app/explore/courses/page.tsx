import type { Metadata } from "next"
import { PublicCoursesDirectory } from "@/features/landing/components/PublicCoursesDirectory"

export const metadata: Metadata = {
  title: "Explore Courses | Innovation LMS",
  description:
    "Browse structured LMS courses with HD videos, downloadable PDFs, and timed exams.",
}

export default function ExploreCoursesPage() {
  return <PublicCoursesDirectory />
}

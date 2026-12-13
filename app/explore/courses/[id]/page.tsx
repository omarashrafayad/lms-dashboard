import type { Metadata } from "next"
import { PublicCourseDetail } from "@/features/landing/components/PublicCourseDetail"

interface PageProps {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = {
  title: "Course Details | Innovation LMS",
  description:
    "Explore course units, HD lessons, PDF packs, quizzes, and instructor details.",
}

export default async function ExploreCourseDetailPage({ params }: PageProps) {
  const { id } = await params
  return <PublicCourseDetail courseId={id} />
}

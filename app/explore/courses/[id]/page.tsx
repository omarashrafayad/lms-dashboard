import type { Metadata } from "next"
import { PublicCourseDetail } from "@/features/landing/components/PublicCourseDetail"
import {
  getServerCourseById,
  getServerCourseLessons,
  getServerLandingData,
} from "@/features/landing/api/landingServerApi"

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const course = await getServerCourseById(id)

  if (!course) {
    return {
      title: "Course Details | Innovation LMS",
      description:
        "Explore course information, specifications, lessons, and lead instructor details.",
    }
  }

  return {
    title: `${course.name}${course.category ? ` — ${course.category}` : ""} | Innovation LMS`,
    description:
      course.description?.trim() ||
      `Explore ${course.name} led by ${course.leadInstructor || "our verified instructors"} on Innovation LMS.`,
  }
}

export default async function ExploreCourseDetailPage({ params }: PageProps) {
  const { id } = await params
  const [initialData, initialCourse, initialLessons] = await Promise.all([
    getServerLandingData(),
    getServerCourseById(id),
    getServerCourseLessons(id),
  ])
  return (
    <PublicCourseDetail
      courseId={id}
      initialData={initialData}
      initialCourse={initialCourse}
      initialLessons={initialLessons}
    />
  )
}

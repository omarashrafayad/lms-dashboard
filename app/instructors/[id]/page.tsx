import type { Metadata } from "next"
import { PublicInstructorDetail } from "@/features/landing/components/PublicInstructorDetail"
import {
  getServerLandingData,
  getServerTeacherById,
} from "@/features/landing/api/landingServerApi"

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const teacher = await getServerTeacherById(id)

  if (!teacher) {
    return {
      title: "Instructor Profile | Innovation LMS",
      description:
        "View instructor qualifications, specializations, and weekly live availability.",
    }
  }

  return {
    title: `${teacher.fullName} | Innovation LMS Instructor`,
    description:
      teacher.bio?.trim() ||
      `Explore ${teacher.fullName}'s profile, specializations, and weekly live availability on Innovation LMS.`,
  }
}

export default async function InstructorDetailPage({ params }: PageProps) {
  const { id } = await params
  const [initialData, initialTeacher] = await Promise.all([
    getServerLandingData(),
    getServerTeacherById(id),
  ])
  return (
    <PublicInstructorDetail
      instructorId={id}
      initialData={initialData}
      initialTeacher={initialTeacher}
    />
  )
}

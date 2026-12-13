import type { Metadata } from "next"
import { PublicInstructorDetail } from "@/features/landing/components/PublicInstructorDetail"

interface PageProps {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = {
  title: "Instructor Profile | Innovation LMS",
  description:
    "View instructor qualifications, courses, live tutoring availability, and reviews.",
}

export default async function InstructorDetailPage({ params }: PageProps) {
  const { id } = await params
  return <PublicInstructorDetail instructorId={id} />
}

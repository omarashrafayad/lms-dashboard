import { StudentTeacherBookingView } from "@/features/dashboard/student-portal/components/StudentTeacherBookingView"

interface PageProps {
  params: Promise<{ teacherId: string }>
}

export default async function StudentTeacherBookingPage({ params }: PageProps) {
  const { teacherId } = await params
  return <StudentTeacherBookingView teacherId={teacherId} />
}

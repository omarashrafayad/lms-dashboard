import { StudentExamPlayerView } from "@/features/dashboard/student-portal/components/StudentExamPlayerView"

interface PageProps {
  params: Promise<{ examId: string }>
}

export default async function StudentExamPage({ params }: PageProps) {
  const { examId } = await params
  return <StudentExamPlayerView examId={examId} />
}

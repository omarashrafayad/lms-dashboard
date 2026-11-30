import { StudentExamResultView } from "@/features/dashboard/student-portal/components/StudentExamResultView"

interface PageProps {
  params: Promise<{ examId: string }>
}

export default async function StudentExamResultPage({ params }: PageProps) {
  const { examId } = await params
  return <StudentExamResultView examId={examId} />
}

import * as React from "react"
import { StudentQuizResultView } from "@/features/dashboard/student-portal/components/StudentQuizResultView"

interface PageProps {
  params: Promise<{ quizId: string }>
}

export default async function StudentQuizResultPage({ params }: PageProps) {
  const { quizId } = await params
  return (
    <React.Suspense
      fallback={<div className="p-8 text-xs text-zinc-500">Loading quiz result...</div>}
    >
      <StudentQuizResultView quizId={quizId} />
    </React.Suspense>
  )
}

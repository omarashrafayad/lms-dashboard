import { Suspense } from "react"
import { PageHeader } from "@/components/layout/PageHeader"
import { ParentExamDetailView } from "@/features/parent-portal/components/ParentExamDetailView"

interface PageProps {
  params: Promise<{ examId: string }>
}

export default async function ParentExamDetailPage({ params }: PageProps) {
  const { examId } = await params
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Exam Result Detail"
        description="Complete score summary, correct/wrong answers breakdown, and performance standing."
      />

      <main className="p-4 sm:p-6 lg:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <Suspense
          fallback={
            <div className="h-44 rounded-3xl bg-zinc-200/70 animate-pulse" />
          }
        >
          <ParentExamDetailView examId={examId} />
        </Suspense>
      </main>
    </div>
  )
}

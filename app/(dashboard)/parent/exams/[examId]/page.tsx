import { PageHeader } from "@/components/layout/PageHeader"
import { ParentExamDetailView } from "@/features/dashboard/parent-portal/components/ParentExamDetailView"

interface PageProps {
  params: Promise<{ examId: string }>
}

export default async function ParentExamDetailPage({ params }: PageProps) {
  const { examId } = await params
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Exam Result Detail"
        description="Complete section breakdown, class average comparison, and teacher remarks."
      />

      <main className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentExamDetailView examId={examId} />
      </main>
    </div>
  )
}

import { PageHeader } from "@/components/layout/PageHeader"
import { ParentExamsView } from "@/features/parent-portal/components/ParentExamsView"

export default function ParentExamsPage() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Exams & Results"
        description="Review upcoming exam schedules and inspect completed exam scorecards."
      />

      <main className="p-4 sm:p-6 lg:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentExamsView />
      </main>
    </div>
  )
}

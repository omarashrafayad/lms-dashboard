import { PageHeader } from "@/components/layout/PageHeader"
import { ParentExamsView } from "@/features/dashboard/parent-portal/components/ParentExamsView"

export default function ParentExamsPage() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Exams & Results"
        description="Review upcoming exam schedules and inspect completed exam scorecards."
      />

      <main className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentExamsView />
      </main>
    </div>
  )
}

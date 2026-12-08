import { PageHeader } from "@/components/layout/PageHeader"
import { ParentPerformanceView } from "@/features/dashboard/parent-portal/components/ParentPerformanceView"

export default function ParentPerformancePage() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Academic Performance"
        description="Track subject grade bars, monthly trajectories, and areas of excellence or focus."
      />

      <main className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentPerformanceView />
      </main>
    </div>
  )
}

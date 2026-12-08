import { PageHeader } from "@/components/layout/PageHeader"
import { ParentChildrenView } from "@/features/dashboard/parent-portal/components/ParentChildrenView"

export default function ParentChildrenPage() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="My Children"
        description="Manage and monitor all enrolled children, their academic stages, subjects, and standing."
      />

      <main className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentChildrenView />
      </main>
    </div>
  )
}

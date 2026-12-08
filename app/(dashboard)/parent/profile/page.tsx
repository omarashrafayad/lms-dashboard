import { PageHeader } from "@/components/layout/PageHeader"
import { ParentProfileView } from "@/features/dashboard/parent-portal/components/ParentProfileView"

export default function ParentProfilePage() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Profile & Settings"
        description="Manage your guardian personal information, linked children, and account security."
      />

      <main className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentProfileView />
      </main>
    </div>
  )
}

import { PageHeader } from "@/components/layout/PageHeader"
import { ParentChildDetailView } from "@/features/dashboard/parent-portal/components/ParentChildDetailView"

interface PageProps {
  params: Promise<{ childId: string }>
}

export default async function ParentChildDetailPage({ params }: PageProps) {
  const { childId } = await params
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Child Academic Profile"
        description="Detailed subject grades, term progress, and exam overview."
      />

      <main className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentChildDetailView childId={childId} />
      </main>
    </div>
  )
}

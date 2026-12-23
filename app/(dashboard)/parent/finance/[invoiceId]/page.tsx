import { PageHeader } from "@/components/layout/PageHeader"
import { ParentInvoiceDetailView } from "@/features/parent-portal/components/ParentInvoiceDetailView"

interface PageProps {
  params: Promise<{ invoiceId: string }>
}

export default async function ParentInvoiceDetailPage({ params }: PageProps) {
  const { invoiceId } = await params
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Invoice Detail"
        description="Itemized tuition breakdown, billing summary, and online payment settlement."
      />

      <main className="p-4 sm:p-6 lg:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentInvoiceDetailView invoiceId={invoiceId} />
      </main>
    </div>
  )
}

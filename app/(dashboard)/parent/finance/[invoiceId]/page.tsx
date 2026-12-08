import { PageHeader } from "@/components/layout/PageHeader"
import { ParentInvoiceDetailView } from "@/features/dashboard/parent-portal/components/ParentInvoiceDetailView"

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

      <main className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentInvoiceDetailView invoiceId={invoiceId} />
      </main>
    </div>
  )
}

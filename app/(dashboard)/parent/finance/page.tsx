import { PageHeader } from "@/components/layout/PageHeader"
import { ParentFinanceView } from "@/features/dashboard/parent-portal/components/ParentFinanceView"

export default function ParentFinancePage() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Finance & Invoices"
        description="Monitor tuition fees, remaining balances, invoices, and payment history."
      />

      <main className="p-6 md:p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto pb-16">
        <ParentFinanceView />
      </main>
    </div>
  )
}

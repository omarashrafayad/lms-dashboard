import { create } from "zustand"
import {
  MOCK_INVOICES,
  MOCK_PARENT_CHILDREN,
  MOCK_PARENT_PROFILE,
  MOCK_PAYMENTS,
} from "../data/mockParentData"
import {
  ParentInvoice,
  ParentPayment,
  ParentProfileData,
} from "../types/parentPortal.types"

interface ParentPortalState {
  selectedChildId: string
  profile: ParentProfileData
  invoices: ParentInvoice[]
  payments: ParentPayment[]
  setSelectedChildId: (childId: string) => void
  updateProfile: (updates: Partial<ParentProfileData>) => void
  payInvoice: (invoiceId: string, method: ParentPayment["method"]) => void
}

export const useParentPortalStore = create<ParentPortalState>((set) => ({
  selectedChildId: MOCK_PARENT_CHILDREN[0].id,
  profile: MOCK_PARENT_PROFILE,
  invoices: MOCK_INVOICES,
  payments: MOCK_PAYMENTS,

  setSelectedChildId: (childId) => set({ selectedChildId: childId }),

  updateProfile: (updates) =>
    set((state) => ({
      profile: { ...state.profile, ...updates },
    })),

  payInvoice: (invoiceId, method) =>
    set((state) => {
      const target = state.invoices.find((inv) => inv.id === invoiceId)
      if (!target || target.status === "Paid") return state

      const today = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
      const reference = `PAY-${Math.floor(10000000 + Math.random() * 90000000)}`

      const updatedInvoices: ParentInvoice[] = state.invoices.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: "Paid",
              paymentMethod: method,
              paymentReference: reference,
              paidDate: today,
            }
          : inv
      )

      const newPayment: ParentPayment = {
        id: `pay-${Date.now()}`,
        date: today,
        amount: target.amount,
        method,
        reference,
        status: "Completed",
        invoiceNumber: target.invoiceNumber,
        childName: target.childName,
      }

      return {
        invoices: updatedInvoices,
        payments: [newPayment, ...state.payments],
      }
    }),
}))

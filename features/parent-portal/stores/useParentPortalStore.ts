import { create } from "zustand"

interface ParentPortalState {
  selectedChildId: string | null
  setSelectedChildId: (childId: string | null) => void
}

export const useParentPortalStore = create<ParentPortalState>((set) => ({
  selectedChildId: null,
  setSelectedChildId: (childId) => set({ selectedChildId: childId }),
}))

"use client"

import { create } from "zustand"

interface SidebarStoreState {
  isMobileOpen: boolean
  pageHeaderCount: number
  openMobile: () => void
  closeMobile: () => void
  toggleMobile: () => void
  registerPageHeader: () => void
  unregisterPageHeader: () => void
}

export const useSidebarStore = create<SidebarStoreState>((set) => ({
  isMobileOpen: false,
  pageHeaderCount: 0,
  openMobile: () => set({ isMobileOpen: true }),
  closeMobile: () => set({ isMobileOpen: false }),
  toggleMobile: () => set((s) => ({ isMobileOpen: !s.isMobileOpen })),
  registerPageHeader: () =>
    set((s) => ({ pageHeaderCount: s.pageHeaderCount + 1 })),
  unregisterPageHeader: () =>
    set((s) => ({ pageHeaderCount: Math.max(0, s.pageHeaderCount - 1) })),
}))

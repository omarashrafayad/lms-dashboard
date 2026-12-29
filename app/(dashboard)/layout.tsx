import * as React from "react"
import { Sidebar, MobileSidebarFallbackBar } from "@/components/layout/Sidebar"
import { RouteGuard } from "@/components/layout/RouteGuard"
import { FirebaseNotificationsProvider } from "@/features/shared/notifications/components/FirebaseNotificationsProvider"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <FirebaseNotificationsProvider>
      <div className="flex min-h-screen bg-background font-sans text-foreground">
        {/* Desktop Sidebar + Mobile/Tablet Slide-Over Drawer */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          <MobileSidebarFallbackBar />
          <RouteGuard>{children}</RouteGuard>
        </div>
      </div>
    </FirebaseNotificationsProvider>
  )
}

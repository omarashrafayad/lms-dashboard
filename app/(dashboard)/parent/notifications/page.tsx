"use client"

import { PageHeader } from "@/components/layout/PageHeader"
import { PortalNotificationsInbox } from "@/features/shared/notifications/components/PortalNotificationsInbox"

export default function ParentNotificationsRoute() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Notifications Center"
        description="Stay notified regarding your children's exams, live sessions, progress updates, and academy announcements."
      />
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <PortalNotificationsInbox portalLabel="Parent Portal" />
      </main>
    </div>
  )
}

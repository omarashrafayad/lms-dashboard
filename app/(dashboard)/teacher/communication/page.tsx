"use client"

import { PageHeader } from "@/components/layout/PageHeader"
import { TeacherCommunicationPage } from "@/features/teacher-portal/components/TeacherCommunicationPage"

export default function TeacherCommunicationRoute() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Communication & Support Hub"
        description="Answer student lesson inquiries, broadcast course announcements, moderate discussions, and chat directly."
      />
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <TeacherCommunicationPage />
      </main>
    </div>
  )
}

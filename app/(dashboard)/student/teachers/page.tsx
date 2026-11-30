"use client"

import { PageHeader } from "@/components/layout/PageHeader"
import { StudentTeachersView } from "@/features/dashboard/student-portal/components/StudentTeachersView"

export default function StudentTeachersRoute() {
  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="My Teachers"
        description="Browse qualified faculty members, inspect schedules, and calculate session quotes."
      />
      <main className="p-6 md:p-8 max-w-7xl w-full mx-auto">
        <StudentTeachersView />
      </main>
    </div>
  )
}

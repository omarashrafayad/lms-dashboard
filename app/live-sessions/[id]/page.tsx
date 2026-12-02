import * as React from "react"
import { LiveSessionEntry } from "@/features/dashboard/live-session/components/LiveSessionEntry"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function LiveSessionPage({ params }: PageProps) {
  const { id } = await params
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center text-xs font-semibold">
          Loading live classroom...
        </div>
      }
    >
      <LiveSessionEntry sessionId={id} />
    </React.Suspense>
  )
}

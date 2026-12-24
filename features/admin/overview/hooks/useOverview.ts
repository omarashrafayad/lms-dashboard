"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getDashboardOverview } from "../api/overviewApi"
import { DashboardOverviewParams } from "../types/overview.types"

export const useDashboardOverview = (params?: DashboardOverviewParams) => {
  const period = params?.period ?? "today"
  const recentStudentsLimit = params?.recentStudentsLimit ?? 5
  const recentTeachersLimit = params?.recentTeachersLimit ?? 5
  const recentInvoicesLimit = params?.recentInvoicesLimit ?? 5
  const upcomingSessionsLimit = params?.upcomingSessionsLimit ?? 5

  return useQuery({
    queryKey: [
      "dashboard-overview",
      period,
      recentStudentsLimit,
      recentTeachersLimit,
      recentInvoicesLimit,
      upcomingSessionsLimit,
    ],
    queryFn: () =>
      getDashboardOverview({
        period,
        recentStudentsLimit,
        recentTeachersLimit,
        recentInvoicesLimit,
        upcomingSessionsLimit,
      }),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 2,
  })
}

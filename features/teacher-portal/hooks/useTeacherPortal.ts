"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  getTeacherHome,
  getTeacherMobileSessions,
  getTeacherMobileFinance,
  getTeacherFinanceTransactions,
  getTeacherTransactionDetail,
  getTeacherMe,
  getMyTeacherTimeSlots,
  addMyTeacherTimeSlots,
} from "../api/teacherPortalApi"
import {
  AddTeacherTimeSlotsPayload,
  TeacherPaginationParams,
} from "../types/teacherApi.types"

export const useTeacherHome = () => {
  return useQuery({
    queryKey: ["teacher-home"],
    queryFn: () => getTeacherHome(),
  })
}

export const useTeacherMobileSessions = (
  params: TeacherPaginationParams = {}
) => {
  return useQuery({
    queryKey: ["teacher-mobile-sessions", params],
    queryFn: () => getTeacherMobileSessions(params),
  })
}

export const useTeacherMobileFinance = (
  params: TeacherPaginationParams = {}
) => {
  return useQuery({
    queryKey: ["teacher-mobile-finance", params],
    queryFn: () => getTeacherMobileFinance(params),
  })
}

export const useTeacherFinanceTransactions = (
  params: TeacherPaginationParams = {}
) => {
  return useQuery({
    queryKey: ["teacher-finance-transactions", params],
    queryFn: () => getTeacherFinanceTransactions(params),
  })
}

export const useTeacherTransactionDetail = (sessionId: string) => {
  return useQuery({
    queryKey: ["teacher-transaction-detail", sessionId],
    queryFn: () => getTeacherTransactionDetail(sessionId),
    enabled: !!sessionId,
  })
}

export const useTeacherMe = () => {
  return useQuery({
    queryKey: ["teacher-me"],
    queryFn: () => getTeacherMe(),
  })
}

export const useTeacherTimeSlots = () => {
  return useQuery({
    queryKey: ["teacher-timeslots"],
    queryFn: () => getMyTeacherTimeSlots(),
  })
}

export const useAddTeacherTimeSlots = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: AddTeacherTimeSlotsPayload) =>
      addMyTeacherTimeSlots(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(["teacher-timeslots"], updated)
      queryClient.invalidateQueries({ queryKey: ["teacher-timeslots"] })
      queryClient.invalidateQueries({ queryKey: ["teacher-me"] })
    },
  })
}

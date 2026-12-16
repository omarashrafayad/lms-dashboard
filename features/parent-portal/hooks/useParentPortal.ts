"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  changeParentPassword,
  getParentChildDetails,
  getParentChildExamDetail,
  getParentChildExams,
  getParentChildren,
  getParentFinance,
  getParentHome,
  getParentMe,
  updateParentProfile,
} from "../api/parentPortalApi"
import {
  ParentChangePasswordPayload,
  ParentFinanceQueryParams,
  ParentHomeQueryParams,
  ParentUpdateProfilePayload,
} from "../types/parentApi.types"

export const useParentHome = (params: ParentHomeQueryParams = {}) => {
  return useQuery({
    queryKey: ["parent-home", params.studentId ?? null, params.previewSize ?? null],
    queryFn: () => getParentHome(params),
  })
}

export const useParentMe = () => {
  return useQuery({
    queryKey: ["parent-me"],
    queryFn: () => getParentMe(),
  })
}

export const useParentChildren = () => {
  return useQuery({
    queryKey: ["parent-children"],
    queryFn: () => getParentChildren(),
  })
}

export const useParentChildDetails = (studentId?: string | null) => {
  return useQuery({
    queryKey: ["parent-child-details", studentId],
    queryFn: () => getParentChildDetails(studentId!),
    enabled: Boolean(studentId),
  })
}

export const useParentChildExams = (studentId?: string | null) => {
  return useQuery({
    queryKey: ["parent-child-exams", studentId],
    queryFn: () => getParentChildExams(studentId!),
    enabled: Boolean(studentId),
  })
}

export const useParentChildExamDetail = (
  studentId?: string | null,
  examId?: string | null
) => {
  return useQuery({
    queryKey: ["parent-child-exam-detail", studentId, examId],
    queryFn: () => getParentChildExamDetail(studentId!, examId!),
    enabled: Boolean(studentId && examId),
  })
}

export const useParentFinance = (params: ParentFinanceQueryParams = {}) => {
  return useQuery({
    queryKey: ["parent-finance", params.studentId ?? "all"],
    queryFn: () => getParentFinance(params),
  })
}

export const useUpdateParentProfile = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ParentUpdateProfilePayload) =>
      updateParentProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(["parent-me"], updated)
      queryClient.invalidateQueries({ queryKey: ["parent-me"] })
      queryClient.invalidateQueries({ queryKey: ["parent-home"] })
    },
  })
}

export const useChangeParentPassword = () => {
  return useMutation({
    mutationFn: (payload: ParentChangePasswordPayload) =>
      changeParentPassword(payload),
  })
}

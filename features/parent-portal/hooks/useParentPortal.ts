"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  changeParentPassword,
  createParentChild,
  getParentChildDetails,
  getParentChildExamDetail,
  getParentChildExams,
  getParentChildren,
  getParentFinance,
  getParentHome,
  getParentMe,
  linkParentChild,
  updateParentProfile,
  verifyParentChild,
} from "../api/parentPortalApi"
import {
  ParentChangePasswordPayload,
  ParentCreateChildPayload,
  ParentFinanceQueryParams,
  ParentHomeQueryParams,
  ParentLinkChildPayload,
  ParentUpdateProfilePayload,
  ParentVerifyChildPayload,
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

export const useVerifyParentChild = () => {
  return useMutation({
    mutationFn: (payload: ParentVerifyChildPayload) =>
      verifyParentChild(payload),
  })
}

export const useLinkParentChild = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ParentLinkChildPayload) => linkParentChild(payload),
    onSuccess: (updatedChildren) => {
      if (Array.isArray(updatedChildren) && updatedChildren.length > 0) {
        queryClient.setQueryData(["parent-children"], updatedChildren)
      }
      queryClient.invalidateQueries({ queryKey: ["parent-children"] })
      queryClient.invalidateQueries({ queryKey: ["parent-home"] })
      queryClient.invalidateQueries({ queryKey: ["parent-me"] })
      queryClient.invalidateQueries({ queryKey: ["parent-finance"] })
    },
  })
}

export const useCreateParentChild = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ParentCreateChildPayload) =>
      createParentChild(payload),
    onSuccess: (updatedChildren) => {
      if (Array.isArray(updatedChildren) && updatedChildren.length > 0) {
        queryClient.setQueryData(["parent-children"], updatedChildren)
      }
      queryClient.invalidateQueries({ queryKey: ["parent-children"] })
      queryClient.invalidateQueries({ queryKey: ["parent-home"] })
      queryClient.invalidateQueries({ queryKey: ["parent-me"] })
      queryClient.invalidateQueries({ queryKey: ["parent-finance"] })
    },
  })
}

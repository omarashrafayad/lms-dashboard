"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  changeMobileTeacherPassword,
  getMobileTeacherMe,
  updateMobileTeacherProfile,
  type ChangeMobileTeacherPasswordPayload,
  type UpdateMobileTeacherProfilePayload,
} from "../api/teacherProfileMutationsApi"

export function useMobileTeacherMe() {
  return useQuery({
    queryKey: ["mobile-teacher-me"],
    queryFn: () => getMobileTeacherMe(),
  })
}

export function useUpdateTeacherProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateMobileTeacherProfilePayload) =>
      updateMobileTeacherProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(["mobile-teacher-me"], updated)
      queryClient.invalidateQueries({ queryKey: ["mobile-teacher-me"] })
      queryClient.invalidateQueries({ queryKey: ["teacher-me"] })
      queryClient.invalidateQueries({ queryKey: ["teacher-home"] })
    },
  })
}

export function useChangeTeacherPassword() {
  return useMutation({
    mutationFn: (payload: ChangeMobileTeacherPasswordPayload) =>
      changeMobileTeacherPassword(payload),
  })
}

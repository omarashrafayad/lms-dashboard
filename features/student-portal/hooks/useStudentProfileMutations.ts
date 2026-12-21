"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  changeMobileStudentPassword,
  getMobileStudentMe,
  updateMobileStudentProfile,
  type ChangeMobileStudentPasswordPayload,
  type UpdateMobileStudentProfilePayload,
} from "../api/studentProfileApi"

export function useMobileStudentMe() {
  return useQuery({
    queryKey: ["mobile-student-me"],
    queryFn: () => getMobileStudentMe(),
  })
}

export function useUpdateStudentProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateMobileStudentProfilePayload) =>
      updateMobileStudentProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(["mobile-student-me"], updated)
      queryClient.invalidateQueries({ queryKey: ["mobile-student-me"] })
      queryClient.invalidateQueries({ queryKey: ["student-me"] })
      queryClient.invalidateQueries({ queryKey: ["student-home"] })
      queryClient.invalidateQueries({ queryKey: ["my-student-profile"] })
    },
  })
}

export function useChangeStudentPassword() {
  return useMutation({
    mutationFn: (payload: ChangeMobileStudentPasswordPayload) =>
      changeMobileStudentPassword(payload),
  })
}

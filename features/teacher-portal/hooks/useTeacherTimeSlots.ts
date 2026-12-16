"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  addMyTeacherTimeSlots,
  getMyTeacherTimeSlots,
} from "../api/teacherTimeSlotsApi"
import type { AddTeacherTimeSlotsPayload } from "../types/teacherApi.types"

export function useTeacherTimeSlots() {
  return useQuery({
    queryKey: ["teacher-timeslots"],
    queryFn: () => getMyTeacherTimeSlots(),
  })
}

export function useAddTeacherTimeSlots() {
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

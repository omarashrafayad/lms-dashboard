"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  changeParentPasswordRequest,
  updateParentProfileRequest,
} from "../api/parentProfileApi"
import type {
  ParentChangePasswordPayload,
  ParentUpdateProfilePayload,
} from "../types/parentApi.types"

export function useUpdateParentProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ParentUpdateProfilePayload) =>
      updateParentProfileRequest(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(["parent-me"], updated)
      queryClient.invalidateQueries({ queryKey: ["parent-me"] })
      queryClient.invalidateQueries({ queryKey: ["parent-home"] })
    },
  })
}

export function useChangeParentPasswordMutation() {
  return useMutation({
    mutationFn: (payload: ParentChangePasswordPayload) =>
      changeParentPasswordRequest(payload),
  })
}

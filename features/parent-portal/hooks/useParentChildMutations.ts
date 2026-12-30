"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  createParentChildRequest,
  linkParentChildRequest,
  verifyParentChildRequest,
} from "../api/parentChildActionsApi"
import type {
  ParentCreateChildPayload,
  ParentLinkChildPayload,
  ParentVerifyChildPayload,
} from "../types/parentApi.types"

export function useVerifyParentChild() {
  return useMutation({
    mutationFn: (payload: ParentVerifyChildPayload) =>
      verifyParentChildRequest(payload),
  })
}

export function useLinkParentChild() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ParentLinkChildPayload) =>
      linkParentChildRequest(payload),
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

export function useCreateParentChild() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ParentCreateChildPayload) =>
      createParentChildRequest(payload),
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

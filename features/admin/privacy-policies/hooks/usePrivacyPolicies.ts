"use client"

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import {
  createPrivacyPolicy,
  deletePrivacyPolicy,
  getLatestPrivacyPolicy,
  getPrivacyPoliciesList,
  getPrivacyPolicyById,
  updatePrivacyPolicy,
} from "../api/privacyPolicyApi"
import {
  PrivacyPolicyQueryParams,
  SavePrivacyPolicyPayload,
} from "../types/privacyPolicy.types"

export const PRIVACY_POLICY_KEYS = {
  all: ["privacy-policies"] as const,
  list: (params: PrivacyPolicyQueryParams) =>
    ["privacy-policies", "list", params] as const,
  latest: () => ["privacy-policies", "latest"] as const,
  detail: (id: string) => ["privacy-policies", "detail", id] as const,
}

export function usePrivacyPoliciesList(params: PrivacyPolicyQueryParams = {}) {
  return useQuery({
    queryKey: PRIVACY_POLICY_KEYS.list(params),
    queryFn: () => getPrivacyPoliciesList(params),
    placeholderData: keepPreviousData,
  })
}

export function useLatestPrivacyPolicy() {
  return useQuery({
    queryKey: PRIVACY_POLICY_KEYS.latest(),
    queryFn: getLatestPrivacyPolicy,
    retry: false,
  })
}

export function usePrivacyPolicyDetail(privacyPolicyId?: string) {
  return useQuery({
    queryKey: PRIVACY_POLICY_KEYS.detail(privacyPolicyId || ""),
    queryFn: () => getPrivacyPolicyById(privacyPolicyId!),
    enabled: Boolean(privacyPolicyId),
  })
}

export function useCreatePrivacyPolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: SavePrivacyPolicyPayload) =>
      createPrivacyPolicy(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_POLICY_KEYS.all })
    },
  })
}

export function useUpdatePrivacyPolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      privacyPolicyId,
      data,
    }: {
      privacyPolicyId: string
      data: SavePrivacyPolicyPayload
    }) => updatePrivacyPolicy(privacyPolicyId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_POLICY_KEYS.all })
      queryClient.invalidateQueries({
        queryKey: PRIVACY_POLICY_KEYS.detail(variables.privacyPolicyId),
      })
    },
  })
}

export function useDeletePrivacyPolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (privacyPolicyId: string) =>
      deletePrivacyPolicy(privacyPolicyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_POLICY_KEYS.all })
    },
  })
}

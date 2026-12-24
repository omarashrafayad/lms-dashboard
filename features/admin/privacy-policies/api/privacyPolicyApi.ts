import clientAxios from "@/lib/axios/clientAxios"
import {
  PrivacyPolicyItem,
  PrivacyPolicyPagedResponse,
  PrivacyPolicyQueryParams,
  SavePrivacyPolicyPayload,
} from "../types/privacyPolicy.types"

function normalizePayload(payload: SavePrivacyPolicyPayload) {
  let effectiveDateIso: string | null = null
  if (payload.effectiveDate && payload.effectiveDate.trim()) {
    const raw = payload.effectiveDate.trim()
    const parsed = raw.includes("T") ? new Date(raw) : new Date(`${raw}T00:00:00.000Z`)
    if (!Number.isNaN(parsed.getTime())) {
      effectiveDateIso = parsed.toISOString()
    }
  }

  return {
    title: payload.title.trim(),
    content: payload.content.trim(),
    summary: payload.summary?.trim() || null,
    version: payload.version?.trim() || null,
    order: Number.isFinite(Number(payload.order)) ? Number(payload.order) : 0,
    effectiveDate: effectiveDateIso,
    isPublished: Boolean(payload.isPublished),
  }
}

export const getPrivacyPoliciesList = async (
  params: PrivacyPolicyQueryParams = {}
): Promise<PrivacyPolicyPagedResponse> => {
  const queryParams: Record<string, string | number | boolean> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize
  if (params.published !== undefined) queryParams.published = params.published
  if (params.search && params.search.trim()) {
    queryParams.search = params.search.trim()
  }

  const res = await clientAxios.get("/content/privacy-policies", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })

  const raw = res.data?.data ?? res.data
  const page = raw?.page ?? params.page ?? 1
  const pageSize = raw?.pageSize ?? params.pageSize ?? 20
  const items: PrivacyPolicyItem[] = Array.isArray(raw?.items)
    ? raw.items
    : Array.isArray(raw)
      ? raw
      : []

  const totalCount =
    typeof raw?.totalCount === "number" ? raw.totalCount : items.length
  const totalPages =
    typeof raw?.totalPages === "number"
      ? Math.max(1, raw.totalPages)
      : Math.max(1, Math.ceil(totalCount / pageSize))

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
  }
}

export const getLatestPrivacyPolicy = async (): Promise<PrivacyPolicyItem | null> => {
  try {
    const res = await clientAxios.get("/content/privacy-policies/latest")
    const data = res.data?.data ?? res.data
    if (!data || typeof data !== "object" || !data.id) return null
    return data as PrivacyPolicyItem
  } catch (err: unknown) {
    const status = (err as { response?: { status?: number } })?.response?.status
    if (status === 404 || status === 204) {
      return null
    }
    throw err
  }
}

export const getPrivacyPolicyById = async (
  privacyPolicyId: string
): Promise<PrivacyPolicyItem> => {
  const res = await clientAxios.get(
    `/content/privacy-policies/${privacyPolicyId}`
  )
  return res.data?.data ?? res.data
}

export const createPrivacyPolicy = async (
  payload: SavePrivacyPolicyPayload
): Promise<PrivacyPolicyItem> => {
  const res = await clientAxios.post(
    "/content/privacy-policies",
    normalizePayload(payload)
  )
  return res.data?.data ?? res.data
}

export const updatePrivacyPolicy = async (
  privacyPolicyId: string,
  payload: SavePrivacyPolicyPayload
): Promise<PrivacyPolicyItem> => {
  const res = await clientAxios.put(
    `/content/privacy-policies/${privacyPolicyId}`,
    normalizePayload(payload)
  )
  return res.data?.data ?? res.data
}

export const deletePrivacyPolicy = async (
  privacyPolicyId: string
): Promise<void> => {
  await clientAxios.delete(`/content/privacy-policies/${privacyPolicyId}`)
}

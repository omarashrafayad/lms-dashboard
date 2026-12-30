import clientAxios from "@/lib/axios/clientAxios"
import {
  ParentApiChildDto,
  ParentChangePasswordPayload,
  ParentChildDetailsResponse,
  ParentChildExamsResponse,
  ParentCreateChildPayload,
  ParentExamResultDetailResponse,
  ParentFinanceQueryParams,
  ParentFinanceResponse,
  ParentHomeQueryParams,
  ParentHomeResponse,
  ParentLinkChildPayload,
  ParentMeResponse,
  ParentUpdateProfilePayload,
  ParentVerifiedChildResponse,
  ParentVerifyChildPayload,
} from "../types/parentApi.types"

const unwrap = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data) as T
}

// 1. GET /api/v1/mobile/parent/home
export const getParentHome = async (
  params: ParentHomeQueryParams = {}
): Promise<ParentHomeResponse> => {
  const queryParams: Record<string, any> = {}
  if (params.studentId) queryParams.studentId = params.studentId
  if (params.previewSize !== undefined)
    queryParams.previewSize = params.previewSize

  const res = await clientAxios.get("/mobile/parent/home", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })
  return unwrap<ParentHomeResponse>(res)
}

// 2. GET /api/v1/mobile/parent/me
export const getParentMe = async (): Promise<ParentMeResponse> => {
  const res = await clientAxios.get("/mobile/parent/me")
  return unwrap<ParentMeResponse>(res)
}

// 3. GET /api/v1/mobile/parent/children
export const getParentChildren = async (): Promise<ParentApiChildDto[]> => {
  const res = await clientAxios.get("/mobile/parent/children")
  const data = unwrap<ParentApiChildDto[] | { items?: ParentApiChildDto[] }>(res)
  if (Array.isArray(data)) return data
  return data?.items ?? []
}

// 4. GET /api/v1/mobile/parent/children/{studentId}
export const getParentChildDetails = async (
  studentId: string
): Promise<ParentChildDetailsResponse> => {
  const res = await clientAxios.get(`/mobile/parent/children/${studentId}`)
  return unwrap<ParentChildDetailsResponse>(res)
}

// 5. GET /api/v1/mobile/parent/children/{studentId}/exams
export const getParentChildExams = async (
  studentId: string
): Promise<ParentChildExamsResponse> => {
  const res = await clientAxios.get(`/mobile/parent/children/${studentId}/exams`)
  return unwrap<ParentChildExamsResponse>(res)
}

// 6. GET /api/v1/mobile/parent/children/{studentId}/exams/{examId}
export const getParentChildExamDetail = async (
  studentId: string,
  examId: string
): Promise<ParentExamResultDetailResponse> => {
  const res = await clientAxios.get(
    `/mobile/parent/children/${studentId}/exams/${examId}`
  )
  return unwrap<ParentExamResultDetailResponse>(res)
}

const normalizeCurrency = (currency?: string | null): string => {
  if (!currency || currency.trim().toUpperCase() === "SAR") {
    return "EGP"
  }
  return currency
}

// 7. GET /api/v1/mobile/parent/finance
export const getParentFinance = async (
  params: ParentFinanceQueryParams = {}
): Promise<ParentFinanceResponse> => {
  const queryParams: Record<string, any> = {}
  if (params.studentId) queryParams.studentId = params.studentId

  const res = await clientAxios.get("/mobile/parent/finance", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })
  const raw = unwrap<ParentFinanceResponse>(res)
  return {
    ...raw,
    summary: raw.summary
      ? { ...raw.summary, currency: normalizeCurrency(raw.summary.currency) }
      : raw.summary,
    invoices: raw.invoices?.map((inv) => ({
      ...inv,
      currency: normalizeCurrency(inv.currency),
    })),
    payments: raw.payments?.map((pay) => ({
      ...pay,
      currency: normalizeCurrency(pay.currency),
    })),
  }
}

// 8. PUT /api/v1/mobile/parent/me
export const updateParentProfile = async (
  payload: ParentUpdateProfilePayload
): Promise<ParentMeResponse> => {
  const res = await clientAxios.put("/mobile/parent/me", payload)
  return unwrap<ParentMeResponse>(res)
}

// 9. POST /api/v1/mobile/parent/me/change-password
export const changeParentPassword = async (
  payload: ParentChangePasswordPayload
): Promise<void> => {
  await clientAxios.post("/mobile/parent/me/change-password", payload)
}

const unwrapChildrenList = (res: { data: any }): ParentApiChildDto[] => {
  const data = unwrap<ParentApiChildDto[] | { items?: ParentApiChildDto[] }>(res)
  if (Array.isArray(data)) return data
  return data?.items ?? []
}

// 10. POST /api/v1/mobile/parent/auth/verify-child
export const verifyParentChild = async (
  payload: ParentVerifyChildPayload
): Promise<ParentVerifiedChildResponse> => {
  const res = await clientAxios.post("/mobile/parent/auth/verify-child", payload)
  return unwrap<ParentVerifiedChildResponse>(res)
}

// 11. POST /api/v1/mobile/parent/children/link
export const linkParentChild = async (
  payload: ParentLinkChildPayload
): Promise<ParentApiChildDto[]> => {
  const res = await clientAxios.post("/mobile/parent/children/link", payload)
  return unwrapChildrenList(res)
}

// 12. POST /api/v1/mobile/parent/children/create
export const createParentChild = async (
  payload: ParentCreateChildPayload
): Promise<ParentApiChildDto[]> => {
  const res = await clientAxios.post("/mobile/parent/children/create", payload)
  return unwrapChildrenList(res)
}

import clientAxios from "@/lib/axios/clientAxios"
import {
  TeacherPaginationParams,
  TeacherHomeResponse,
  TeacherSessionsResponse,
  TeacherFinanceResponse,
  TeacherFinanceTransactionsResponse,
  TeacherTransactionDetailResponse,
  TeacherMeResponse,
  TeacherTimeSlotsResponse,
  AddTeacherTimeSlotsPayload,
} from "../types/teacherApi.types"

const unwrap = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data) as T
}

// 1. /api/v1/mobile/teacher/home
export const getTeacherHome = async (): Promise<TeacherHomeResponse> => {
  const res = await clientAxios.get("/mobile/teacher/home")
  return unwrap<TeacherHomeResponse>(res)
}

// 2. /api/v1/mobile/teacher/sessions (page, pageSize)
export const getTeacherMobileSessions = async (
  params: TeacherPaginationParams = {}
): Promise<TeacherSessionsResponse> => {
  const queryParams: Record<string, any> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize

  const res = await clientAxios.get("/mobile/teacher/sessions", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })
  return unwrap<TeacherSessionsResponse>(res)
}

// 3. /api/v1/mobile/teacher/finance (page, pageSize)
export const getTeacherMobileFinance = async (
  params: TeacherPaginationParams = {}
): Promise<TeacherFinanceResponse> => {
  const queryParams: Record<string, any> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize

  const res = await clientAxios.get("/mobile/teacher/finance", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })
  return unwrap<TeacherFinanceResponse>(res)
}

// 4. /api/v1/mobile/teacher/finance/transactions (page, pageSize)
export const getTeacherFinanceTransactions = async (
  params: TeacherPaginationParams = {}
): Promise<TeacherFinanceTransactionsResponse> => {
  const queryParams: Record<string, any> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize

  const res = await clientAxios.get("/mobile/teacher/finance/transactions", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })
  return unwrap<TeacherFinanceTransactionsResponse>(res)
}

// 5. /api/v1/mobile/teacher/finance/transactions/{sessionId}
export const getTeacherTransactionDetail = async (
  sessionId: string
): Promise<TeacherTransactionDetailResponse> => {
  const res = await clientAxios.get(`/mobile/teacher/finance/transactions/${sessionId}`)
  return unwrap<TeacherTransactionDetailResponse>(res)
}

// 6. /api/v1/teachers/me
export const getTeacherMe = async (): Promise<TeacherMeResponse> => {
  const res = await clientAxios.get("/teachers/me")
  return unwrap<TeacherMeResponse>(res)
}

// 7. GET /api/v1/teachers/me/timeslots
export const getMyTeacherTimeSlots =
  async (): Promise<TeacherTimeSlotsResponse> => {
    const res = await clientAxios.get("/teachers/me/timeslots")
    return unwrap<TeacherTimeSlotsResponse>(res)
  }

// 8. POST /api/v1/teachers/me/timeslots
export const addMyTeacherTimeSlots = async (
  payload: AddTeacherTimeSlotsPayload
): Promise<TeacherTimeSlotsResponse> => {
  const res = await clientAxios.post("/teachers/me/timeslots", payload)
  return unwrap<TeacherTimeSlotsResponse>(res)
}

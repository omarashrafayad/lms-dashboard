import clientAxios from "@/lib/axios/clientAxios"
import {
  ApiTeacher,
  ApiSubject,
  ApiTeachingLevel,
  TeacherQueryParams,
  TeachersPaginatedResponse,
  TeacherDuesReport,
  TeacherDuesParams,
} from "../types/teacher.types"
import { normalizePaginatedResponse } from "@/types/pagination"

export const getTeachers = async (
  params: TeacherQueryParams = {}
): Promise<TeachersPaginatedResponse> => {
  const queryParams: Record<string, any> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize
  if (params.search && params.search.trim()) queryParams.search = params.search.trim()
  if (params.subject && params.subject !== "all") queryParams.subject = params.subject
  if (params.academicStageId && params.academicStageId !== "all") {
    queryParams.academicStageId = params.academicStageId
  }
  if (params.status && params.status !== "all") queryParams.status = params.status
  if (params.availability && params.availability !== "all") queryParams.availability = params.availability

  const res = await clientAxios.get("/teachers", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })

  const raw = res.data?.data ?? res.data ?? {}
  const normalized = normalizePaginatedResponse<ApiTeacher>(res.data, params.page, params.pageSize)

  return {
    ...normalized,
    totalTeachers:
      typeof raw.totalTeachers === "number" ? raw.totalTeachers : normalized.totalCount,
    activeTeachers:
      typeof raw.activeTeachers === "number" ? raw.activeTeachers : 0,
    upcomingSessions:
      typeof raw.upcomingSessions === "number" ? raw.upcomingSessions : 0,
  }
}

export const getTeacherById = async (teacherId: string): Promise<ApiTeacher> => {
  const res = await clientAxios.get(`/teachers/${teacherId}`)
  return res.data?.data || res.data
}

export const createTeacher = async (data: FormData): Promise<ApiTeacher> => {
  const res = await clientAxios.post("/teachers", data)
  return res.data?.data || res.data
}

export const updateTeacher = async (
  teacherId: string,
  data: FormData
): Promise<ApiTeacher> => {
  const res = await clientAxios.put(`/teachers/${teacherId}`, data)
  return res.data?.data || res.data
}

export const deleteTeacher = async (teacherId: string): Promise<void> => {
  await clientAxios.delete(`/teachers/${teacherId}`)
}

export const getSubjects = async (): Promise<ApiSubject[]> => {
  const res = await clientAxios.get("/curriculum/subjects")
  if (Array.isArray(res.data)) {
    return res.data
  }
  if (res.data && Array.isArray(res.data.items)) {
    return res.data.items
  }
  if (res.data && Array.isArray(res.data.data)) {
    return res.data.data
  }
  if (res.data && Array.isArray(res.data.value)) {
    return res.data.value
  }
  return []
}

export const getTeachingLevels = async (): Promise<ApiTeachingLevel[]> => {
  const res = await clientAxios.get("/teaching-levels")
  if (Array.isArray(res.data.items)) {
    return res.data.items
  }
  if (res.data && Array.isArray(res.data.items)) {
    return res.data.items
  }
  return []
}

export const getAllTeachersDues = async (
  params: TeacherDuesParams = {}
): Promise<TeacherDuesReport> => {
  const queryParams: Record<string, string> = {}
  if (params.from) queryParams.from = params.from
  if (params.to) queryParams.to = params.to

  const res = await clientAxios.get("/teachers/dues", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })
  return res.data?.data || res.data
}

export const getTeacherDues = async (
  teacherId: string,
  params: TeacherDuesParams = {}
): Promise<TeacherDuesReport> => {
  const queryParams: Record<string, string> = {}
  if (params.from) queryParams.from = params.from
  if (params.to) queryParams.to = params.to

  const res = await clientAxios.get(`/teachers/${teacherId}/dues`, {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })
  return res.data?.data || res.data
}

export const getMyTeacherProfile = async (): Promise<ApiTeacher> => {
  const res = await clientAxios.get("/teachers/me")
  return res.data?.data || res.data
}

export const getMyTeacherFinance = async (
  params: TeacherDuesParams = {}
): Promise<TeacherDuesReport> => {
  const queryParams: Record<string, string> = {}
  if (params.from) queryParams.from = params.from
  if (params.to) queryParams.to = params.to

  const res = await clientAxios.get("/billing/teachers/me/finance", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })
  return res.data?.data || res.data
}


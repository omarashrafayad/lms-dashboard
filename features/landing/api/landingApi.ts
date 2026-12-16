import axios from "axios"
import type { LandingPageResponse } from "../types/landing.types"
import type {
  ApiSubject,
  ApiTeacher,
  ApiTeachingLevel,
  TeacherQueryParams,
} from "@/features/admin/teacher/types/teacher.types"
import type {
  ApiCourse,
  CourseQueryParams,
} from "@/features/admin/course/types/course.types"
import {
  normalizePaginatedResponse,
  type PaginatedResponse,
} from "@/types/pagination"

const API_BASE_URL = "https://lmssiteapi.runasp.net/api/v1"

const publicAxios = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: "application/json" },
  timeout: 12000,
})

export interface PublicCourseLesson {
  id: string
  name: string
  title?: string | null
  description?: string | null
  lessonOrder?: number | null
  duration?: number | string | null
  accessType?: string | null
  status?: string | null
  videoUrl?: string | null
  isOfflineAvailable?: boolean | null
  createdAt?: string | null
}

export interface PublicCourseSettings {
  allowVideoDownload?: boolean
  allowPdfResourceDownload?: boolean
  certificateUponCompletion?: boolean
}

export async function fetchPublicLandingData(): Promise<LandingPageResponse> {
  const response = await publicAxios.get<
    LandingPageResponse | { data?: LandingPageResponse }
  >("/landing")

  const payload = response.data
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    payload.data &&
    typeof payload.data === "object"
  ) {
    return payload.data
  }

  return (payload as LandingPageResponse) ?? {}
}

export async function fetchPublicTeachers(
  params: TeacherQueryParams = {}
): Promise<PaginatedResponse<ApiTeacher>> {
  const queryParams: Record<string, string | number> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize
  if (params.search && params.search.trim()) {
    queryParams.search = params.search.trim()
  }
  if (params.subject && params.subject !== "all") {
    queryParams.subject = params.subject
  }
  if (params.status && params.status !== "all") {
    queryParams.status = params.status
  }
  if (params.availability && params.availability !== "all") {
    queryParams.availability = params.availability
  }

  const res = await publicAxios.get("/teachers", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })

  return normalizePaginatedResponse<ApiTeacher>(
    res.data,
    params.page ?? 1,
    params.pageSize ?? 9
  )
}

export async function fetchPublicTeacherById(
  teacherId: string
): Promise<ApiTeacher> {
  const res = await publicAxios.get(`/teachers/${teacherId}`)
  return res.data?.data || res.data?.value || res.data
}

export async function fetchPublicSubjects(): Promise<ApiSubject[]> {
  const res = await publicAxios.get("/curriculum/subjects", {
    params: { page: 1, pageSize: 100 },
  })
  if (Array.isArray(res.data)) return res.data
  if (res.data && Array.isArray(res.data.items)) return res.data.items
  if (res.data && Array.isArray(res.data.data)) return res.data.data
  if (res.data && Array.isArray(res.data.value)) return res.data.value
  return []
}

export async function fetchPublicTeachingLevels(): Promise<ApiTeachingLevel[]> {
  const res = await publicAxios.get("/teaching-levels", {
    params: { page: 1, pageSize: 50 },
  })
  if (Array.isArray(res.data)) return res.data
  if (res.data && Array.isArray(res.data.items)) return res.data.items
  if (res.data && Array.isArray(res.data.data)) return res.data.data
  return []
}

export async function fetchPublicCourses(
  params: CourseQueryParams = {}
): Promise<PaginatedResponse<ApiCourse>> {
  const queryParams: Record<string, string | number> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize
  if (params.search && params.search.trim()) {
    queryParams.search = params.search.trim()
  }
  if (params.category && params.category !== "all") {
    queryParams.category = params.category
  }
  if (params.level && params.level !== "all") {
    queryParams.level = params.level
  }
  if (params.status && params.status !== "all") {
    queryParams.status = params.status
  }

  const res = await publicAxios.get("/curriculum/courses", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })

  return normalizePaginatedResponse<ApiCourse>(
    res.data,
    params.page ?? 1,
    params.pageSize ?? 9
  )
}

export async function fetchPublicCourseById(
  courseId: string
): Promise<ApiCourse> {
  const res = await publicAxios.get(`/curriculum/courses/${courseId}`)
  return res.data?.data || res.data?.value || res.data
}

export async function fetchPublicCourseLessons(
  courseId: string
): Promise<PublicCourseLesson[]> {
  const res = await publicAxios.get(`/curriculum/lessons/course/${courseId}`)
  const payload = res.data?.data ?? res.data?.items ?? res.data
  return Array.isArray(payload) ? payload : []
}

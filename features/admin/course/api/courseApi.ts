import clientAxios from "@/lib/axios/clientAxios"
import {
  ApiCourse,
  CreateCoursePayload,
  UpdateCoursePayload,
  CourseQueryParams,
  CourseEnrolledStudent,
  CourseStudentsQueryParams,
  CourseAnalysisResponse,
} from "../types/course.types"
import { PaginatedResponse, normalizePaginatedResponse } from "@/types/pagination"

function buildCourseFormData(
  data: CreateCoursePayload | UpdateCoursePayload | FormData,
  courseId?: string
): FormData {
  if (data instanceof FormData) return data

  const fd = new FormData()
  if (courseId) fd.append("CourseId", courseId)
  if (data.name !== undefined) fd.append("Name", data.name)
  if (data.description !== undefined) fd.append("Description", data.description)
  if (data.category !== undefined) fd.append("Category", data.category)
  if (data.categoryId) fd.append("CategoryId", data.categoryId)
  if (data.difficultyLevel !== undefined)
    fd.append("DifficultyLevel", data.difficultyLevel)
  if (data.leadInstructorId) fd.append("LeadInstructorId", data.leadInstructorId)
  if (data.leadInstructor !== undefined)
    fd.append("LeadInstructor", data.leadInstructor)
  if (data.instructionLanguage !== undefined)
    fd.append("InstructionLanguage", data.instructionLanguage)
  if (data.targetAudience !== undefined)
    fd.append("TargetAudience", data.targetAudience)
  if (data.prerequisites !== undefined)
    fd.append("Prerequisites", data.prerequisites)
  if (data.estimatedDurationHours !== undefined)
    fd.append("EstimatedDurationHours", String(data.estimatedDurationHours))
  if (data.coverImageUrl !== undefined)
    fd.append("CoverImageUrl", data.coverImageUrl)
  if ("status" in data && data.status !== undefined)
    fd.append("Status", data.status)
  if (data.order !== undefined) fd.append("Order", String(data.order))
  if (data.image) fd.append("image", data.image)

  return fd
}

export const getCourses = async (
  params: CourseQueryParams = {}
): Promise<PaginatedResponse<ApiCourse>> => {
  const queryParams: Record<string, any> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize
  if (params.search && params.search.trim()) queryParams.search = params.search.trim()
  if (params.category && params.category !== "all") queryParams.category = params.category
  if (params.level && params.level !== "all") queryParams.level = params.level
  if (params.status && params.status !== "all") queryParams.status = params.status

  const res = await clientAxios.get("/curriculum/courses", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })

  return normalizePaginatedResponse<ApiCourse>(res.data, params.page, params.pageSize)
}

export const createCourse = async (
  data: CreateCoursePayload | FormData
): Promise<ApiCourse> => {
  const body = buildCourseFormData(data)
  const res = await clientAxios.post("/curriculum/courses", body, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return res.data?.data || res.data?.value || res.data
}

export const getCourseById = async (courseId: string): Promise<ApiCourse> => {
  const res = await clientAxios.get(`/curriculum/courses/${courseId}`)
  return res.data?.data || res.data?.value || res.data
}

export const updateCourse = async (
  courseId: string,
  data: UpdateCoursePayload | FormData
): Promise<ApiCourse> => {
  const body = buildCourseFormData(data, courseId)
  const res = await clientAxios.put(`/curriculum/courses/${courseId}`, body, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return res.data?.data || res.data?.value || res.data
}

export const deleteCourse = async (courseId: string): Promise<void> => {
  await clientAxios.delete(`/curriculum/courses/${courseId}`)
}

export const getCourseLessons = async (courseId: string) => {
  const res = await clientAxios.get(`/curriculum/lessons/course/${courseId}`)
  const data = res.data?.data ?? res.data
  return Array.isArray(data) ? data : []
}

export const getCourseStudents = async (
  courseId: string,
  params: CourseStudentsQueryParams = {}
): Promise<PaginatedResponse<CourseEnrolledStudent>> => {
  const queryParams: Record<string, any> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize
  if (params.search && params.search.trim()) queryParams.search = params.search.trim()
  if (params.status && params.status !== "all") queryParams.status = params.status

  const res = await clientAxios.get(`/curriculum/courses/${courseId}/students`, {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })

  return normalizePaginatedResponse<CourseEnrolledStudent>(
    res.data,
    params.page,
    params.pageSize
  )
}

export const getCourseAnalysis = async (
  courseId: string,
  recentLimit = 10
): Promise<CourseAnalysisResponse> => {
  const res = await clientAxios.get(`/curriculum/courses/${courseId}/analysis`, {
    params: { recentLimit },
  })
  return res.data?.data || res.data?.value || res.data
}

// Backward compatibility aliases
export const getCourseList = getCourses
export const getCourseDetailById = getCourseById

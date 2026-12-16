import { cache } from "react"
import type { LandingPageResponse } from "../types/landing.types"
import type { ApiTeacher } from "@/features/admin/teacher/types/teacher.types"
import type { ApiCourse } from "@/features/admin/course/types/course.types"
import type { PublicCourseLesson } from "./landingApi"
import {
  normalizePaginatedResponse,
  type PaginatedResponse,
} from "@/types/pagination"

const API_BASE_URL = "https://lmssiteapi.runasp.net/api/v1"

async function serverFetchJson<T>(
  path: string,
  revalidate = 60
): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate },
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) {
      return null
    }

    return (await res.json()) as T
  } catch {
    return null
  }
}

/**
 * Server-side fetcher for GET /api/v1/landing.
 */
export const getServerLandingData = cache(
  async (): Promise<LandingPageResponse | null> => {
    const payload = await serverFetchJson<
      LandingPageResponse | { data?: LandingPageResponse }
    >("/landing", 60)

    if (!payload) return null

    if (
      typeof payload === "object" &&
      "data" in payload &&
      payload.data &&
      typeof payload.data === "object"
    ) {
      return payload.data
    }

    return payload as LandingPageResponse
  }
)

export const getServerTeachersPage = cache(
  async (
    page = 1,
    pageSize = 9
  ): Promise<PaginatedResponse<ApiTeacher> | null> => {
    const payload = await serverFetchJson<unknown>(
      `/teachers?page=${page}&pageSize=${pageSize}`,
      60
    )
    if (!payload) return null
    return normalizePaginatedResponse<ApiTeacher>(payload, page, pageSize)
  }
)

export const getServerTeacherById = cache(
  async (teacherId: string): Promise<ApiTeacher | null> => {
    const payload = await serverFetchJson<
      ApiTeacher | { data?: ApiTeacher; value?: ApiTeacher }
    >(`/teachers/${encodeURIComponent(teacherId)}`, 60)

    if (!payload) return null
    if (typeof payload === "object" && "data" in payload && payload.data) {
      return payload.data
    }
    if (typeof payload === "object" && "value" in payload && payload.value) {
      return payload.value
    }
    return payload as ApiTeacher
  }
)

export const getServerCoursesPage = cache(
  async (
    page = 1,
    pageSize = 9
  ): Promise<PaginatedResponse<ApiCourse> | null> => {
    const payload = await serverFetchJson<unknown>(
      `/curriculum/courses?page=${page}&pageSize=${pageSize}`,
      60
    )
    if (!payload) return null
    return normalizePaginatedResponse<ApiCourse>(payload, page, pageSize)
  }
)

export const getServerCourseById = cache(
  async (courseId: string): Promise<ApiCourse | null> => {
    const payload = await serverFetchJson<
      ApiCourse | { data?: ApiCourse; value?: ApiCourse }
    >(`/curriculum/courses/${encodeURIComponent(courseId)}`, 60)

    if (!payload) return null
    if (typeof payload === "object" && "data" in payload && payload.data) {
      return payload.data
    }
    if (typeof payload === "object" && "value" in payload && payload.value) {
      return payload.value
    }
    return payload as ApiCourse
  }
)

export const getServerCourseLessons = cache(
  async (courseId: string): Promise<PublicCourseLesson[] | null> => {
    const payload = await serverFetchJson<
      PublicCourseLesson[] | { data?: PublicCourseLesson[]; items?: PublicCourseLesson[] }
    >(`/curriculum/lessons/course/${encodeURIComponent(courseId)}`, 60)

    if (!payload) return null
    if (Array.isArray(payload)) return payload
    if (Array.isArray(payload.data)) return payload.data
    if (Array.isArray(payload.items)) return payload.items
    return []
  }
)

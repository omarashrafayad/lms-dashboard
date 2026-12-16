"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  fetchPublicCourseById,
  fetchPublicCourseLessons,
  fetchPublicCourses,
  fetchPublicLandingData,
  fetchPublicSubjects,
  fetchPublicTeacherById,
  fetchPublicTeachers,
  fetchPublicTeachingLevels,
  type PublicCourseLesson,
} from "../api/landingApi"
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
import type { PaginatedResponse } from "@/types/pagination"

export const PUBLIC_LANDING_QUERY_KEY = ["public-landing"] as const

export function useLandingData(initialData?: LandingPageResponse | null) {
  const hasServerData = Boolean(initialData)

  return useQuery<LandingPageResponse>({
    queryKey: PUBLIC_LANDING_QUERY_KEY,
    queryFn: fetchPublicLandingData,
    initialData: initialData ?? undefined,
    enabled: !hasServerData,
    staleTime: 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function usePublicTeachers(
  params: TeacherQueryParams,
  initialData?: PaginatedResponse<ApiTeacher> | null
) {
  const isDefaultFirstPage =
    (params.page ?? 1) === 1 &&
    (params.pageSize ?? 9) === 9 &&
    !params.search &&
    !params.subject &&
    !params.status &&
    !params.availability

  return useQuery<PaginatedResponse<ApiTeacher>>({
    queryKey: ["public-teachers", params],
    queryFn: () => fetchPublicTeachers(params),
    initialData: isDefaultFirstPage && initialData ? initialData : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function usePublicTeacherDetail(
  teacherId: string,
  initialData?: ApiTeacher | null
) {
  return useQuery<ApiTeacher>({
    queryKey: ["public-teacher-detail", teacherId],
    queryFn: () => fetchPublicTeacherById(teacherId),
    initialData: initialData ?? undefined,
    enabled: Boolean(teacherId),
    staleTime: 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function usePublicSubjects() {
  return useQuery<ApiSubject[]>({
    queryKey: ["public-subjects"],
    queryFn: fetchPublicSubjects,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function usePublicTeachingLevels() {
  return useQuery<ApiTeachingLevel[]>({
    queryKey: ["public-teaching-levels"],
    queryFn: fetchPublicTeachingLevels,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function usePublicCourses(
  params: CourseQueryParams,
  initialData?: PaginatedResponse<ApiCourse> | null
) {
  const isDefaultFirstPage =
    (params.page ?? 1) === 1 &&
    (params.pageSize ?? 9) === 9 &&
    !params.search &&
    !params.category &&
    !params.level &&
    !params.status

  return useQuery<PaginatedResponse<ApiCourse>>({
    queryKey: ["public-courses", params],
    queryFn: () => fetchPublicCourses(params),
    initialData: isDefaultFirstPage && initialData ? initialData : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function usePublicCourseDetail(
  courseId: string,
  initialData?: ApiCourse | null
) {
  return useQuery<ApiCourse>({
    queryKey: ["public-course-detail", courseId],
    queryFn: () => fetchPublicCourseById(courseId),
    initialData: initialData ?? undefined,
    enabled: Boolean(courseId),
    staleTime: 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

export function usePublicCourseLessons(
  courseId: string,
  initialData?: PublicCourseLesson[] | null
) {
  return useQuery<PublicCourseLesson[]>({
    queryKey: ["public-course-lessons", courseId],
    queryFn: () => fetchPublicCourseLessons(courseId),
    initialData: initialData ?? undefined,
    enabled: Boolean(courseId),
    staleTime: 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  })
}

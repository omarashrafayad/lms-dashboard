"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  getCourses,
  getCourseById,
  getCourseLessons,
  getCourseStudents,
  getCourseAnalysis,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../api/courseApi"
import {
  CreateCoursePayload,
  UpdateCoursePayload,
  CourseQueryParams,
  CourseStudentsQueryParams,
} from "../types/course.types"

export const useCourses = (
  params: CourseQueryParams = {},
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: ["courses", params],
    queryFn: () => getCourses(params),
    ...options,
  })
}

export const useCourse = (courseId: string) => {
  return useQuery({
    queryKey: ["course", courseId],
    queryFn: () => getCourseById(courseId),
    enabled: !!courseId,
  })
}

export const useCourseDetail = useCourse

export const useCourseLessons = (courseId: string) => {
  return useQuery({
    queryKey: ["course-lessons", courseId],
    queryFn: () => getCourseLessons(courseId),
    enabled: !!courseId,
  })
}

export const useCourseStudents = (
  courseId: string,
  params: CourseStudentsQueryParams = {},
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: ["course-students", courseId, params],
    queryFn: () => getCourseStudents(courseId, params),
    enabled: options?.enabled !== undefined ? options.enabled && !!courseId : !!courseId,
  })
}

export const useCourseAnalysis = (
  courseId: string,
  recentLimit = 10,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: ["course-analysis", courseId, recentLimit],
    queryFn: () => getCourseAnalysis(courseId, recentLimit),
    enabled: options?.enabled !== undefined ? options.enabled && !!courseId : !!courseId,
  })
}

export const useCreateCourse = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateCoursePayload | FormData) => createCourse(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] })
    },
  })
}

export const useUpdateCourse = (defaultCourseId?: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      courseId,
      data,
    }: {
      courseId?: string
      data: UpdateCoursePayload | FormData
    }) => {
      const id = courseId || defaultCourseId
      if (!id) throw new Error("Course ID is required for update")
      return updateCourse(id, data)
    },
    onSuccess: (_, variables) => {
      const id = variables.courseId || defaultCourseId
      queryClient.invalidateQueries({ queryKey: ["courses"] })
      if (id) {
        queryClient.invalidateQueries({ queryKey: ["course", id] })
        queryClient.invalidateQueries({ queryKey: ["course-analysis", id] })
      }
    },
  })
}

export const useDeleteCourse = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (courseId: string) => deleteCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] })
    },
  })
}

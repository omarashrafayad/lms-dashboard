export type CourseLevel = "Beginner" | "Intermediate" | "Advanced"
export type CourseStatus = "Published" | "Draft" | "Archived"
export type CourseLessonType = "Video" | "Reading" | "Quiz"

export type CourseCategory = string

import { QuizQuestion } from "@/features/admin/lesson/types/lesson.types"

export interface CourseLessonItem {
  id: string
  order: number
  title: string
  type: CourseLessonType
  duration: string
  offlineAvailable: boolean
  description?: string
  videoUrl?: string
}

export interface CourseExamData {
  title: string
  description?: string
  timeLimit: number
  attemptsAllowed: number
  passingScore: number
  courseLevel?: string
  isPublished: boolean
  questions: QuizQuestion[]
}

export interface StudentProgressItem {
  id: string
  name: string
  progress: number
  score: number
  correctAnswers: string
  wrongAnswers: string
}

export interface CourseEnrolledStudent {
  studentId: string
  studentName?: string | null
  email?: string | null
  enrollmentId: string
  enrolledAt: string
  status?: string | null
  progressPercentage: number
}

export interface CourseAnalysisActivityItem {
  id?: string
  title?: string | null
  action?: string | null
  description?: string | null
  timestamp?: string | null
  createdAt?: string | null
}

export interface CourseAnalysisResponse {
  courseId: string
  courseName?: string | null
  status?: string | null
  totalLessons: number
  publishedLessons: number
  totalSessions: number
  upcomingSessions: number
  completedSessions: number
  totalStudents: number
  activeStudents: number
  completedStudents: number
  averageProgressPercentage: number
  completionRate: number
  hasExam: boolean
  examAttempts: number
  examPassedCount: number
  examPassRate: number
  averageExamScore?: number | null
  lastActivityAt?: string | null
  lastActivity?: CourseAnalysisActivityItem[] | null
}

export interface CourseAnalyticsData {
  completionRate: string
  avgWatchTime: string
  activeLearners: number
  lessonEngagement: { lesson: string; value: number }[]
}

export interface CourseActivityItem {
  id: string
  action: string
  date: string
}

export interface ApiCourse {
  id: string
  name: string
  description: string
  category: string
  categoryId?: string | null
  difficultyLevel: string
  leadInstructor: string
  leadInstructorId?: string | null
  instructionLanguage: string
  targetAudience: string
  prerequisites: string
  estimatedDurationHours: number
  status: string
  coverImageUrl?: string | null
  order?: number
  settings?: any
  createdAt?: string
  updatedAt?: string

  // Compatibility helpers
  title?: string
  instructor?: string
  level?: CourseLevel
  duration?: string
  rating?: number
  lessonsCount?: number
  studentsCount?: number
  lastUpdated?: string
  lessons?: CourseLessonItem[]
  stats?: {
    totalLessons: number
    totalVideos: number
    estimatedDuration: string
    totalStudents: number
    completionRate: string
  }
  exam?: CourseExamData | null
  students?: StudentProgressItem[]
  analytics?: CourseAnalyticsData
  activityHistory?: CourseActivityItem[]
}

export type Course = ApiCourse
export type CourseListItem = ApiCourse

export interface CreateCoursePayload {
  name: string
  description: string
  category?: string
  categoryId?: string
  difficultyLevel: string
  leadInstructorId?: string
  leadInstructor: string
  instructionLanguage: string
  targetAudience: string
  prerequisites: string
  estimatedDurationHours: number
  coverImageUrl?: string
  order?: number
  image?: File | null
}

export interface UpdateCoursePayload {
  courseId?: string
  name?: string
  description?: string
  category?: string
  categoryId?: string
  difficultyLevel?: string
  leadInstructorId?: string
  leadInstructor?: string
  instructionLanguage?: string
  targetAudience?: string
  prerequisites?: string
  estimatedDurationHours?: number
  coverImageUrl?: string
  order?: number
  status?: string
  image?: File | null
}

export interface CourseDetail extends ApiCourse {
  language?: string
  allowVideoDownload?: boolean
  allowPdfDownload?: boolean
  certificateAvailable?: boolean
}

export interface CourseFilterState {
  search: string
  category: string
  level: string
  duration: string
  status: string
}

export interface CourseQueryParams {
  search?: string
  page?: number
  pageSize?: number
  category?: string
  level?: string
  status?: string
}

export interface CourseStudentsQueryParams {
  search?: string
  status?: string
  page?: number
  pageSize?: number
}

export interface CreateCourseLessonPayload {
  title: string
  type: CourseLessonType
  duration: string
  offlineAvailable: boolean
  description?: string
}

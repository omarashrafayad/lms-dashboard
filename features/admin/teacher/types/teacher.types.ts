import type { PaginatedResponse } from "@/types/pagination"

export type TeacherAvailabilityStatus = "Available" | "Busy" | "Offline" | "Unavailable"
export type TeacherStatus = "Active" | "Inactive"

export type Teacher = ApiTeacher

export interface TeacherFilterState {
  search: string
  subject: string
  academicStageId: string
  status: string
  availability: string
}

export interface TeacherQueryParams {
  search?: string
  page?: number
  pageSize?: number
  subject?: string
  academicStageId?: string
  status?: string
  availability?: string
}

export interface TeachersPaginatedResponse extends PaginatedResponse<ApiTeacher> {
  totalTeachers: number
  activeTeachers: number
  upcomingSessions: number
}

export interface ApiTeacherSpecialization {
  subjectId: string
  subjectName?: string | null
  teachingLevelId?: string | null
  teachingLevelName?: string | null
  academicStageId: string
  academicStageName?: string | null
}

export interface ApiTeacherAvailabilitySlot {
  id?: string
  dayOfWeek: number
  startTime: string
  endTime: string
}

export interface ApiTeacherReviewItem {
  id?: string
  studentName?: string | null
  reviewerName?: string | null
  rating?: number | null
  score?: number | null
  comment?: string | null
  createdAt?: string | null
}

export interface ApiTeacherReviews {
  averageRating?: number | null
  totalReviews?: number
  items?: ApiTeacherReviewItem[]
}

export interface ApiTeacherSessionItem {
  id: string
  title?: string
  courseOrSubject?: string
  studentName?: string
  studentCount?: number
  scheduledStart: string
  scheduledEnd: string
  durationMinutes?: number
  sessionType?: string
  status?: string
  displayStatus?: string
}

export interface ApiTeacherSessionsGroup {
  upcomingCount?: number
  previousCount?: number
  completedCount?: number
  lastActivity?: string | null
  upcoming?: ApiTeacherSessionItem[]
  previous?: ApiTeacherSessionItem[]
}

export interface ApiTeacher {
  id: string
  email: string
  fullName: string
  phoneNumber?: string | null
  nationalId?: string | null
  gender?: string | null
  genderId?: string | null
  dateOfBirth?: string | null
  educationStage?: string | null
  educationSystem?: string | null
  qualifications?: string | null
  yearsOfExperience?: number | null
  costPerHour?: number | null
  applicationPercentage?: number | null
  bio?: string | null
  history?: string | null
  isActive: boolean
  isAvailable?: boolean | null
  profilePhotoUrl?: string | null
  profileImage?: string | null
  universityDegreeCertificateUrl?: string | null
  nationalIdDocumentUrl?: string | null
  createdAt: string
  role?: string | null
  specializations?: ApiTeacherSpecialization[] | null
  availabilitySlots?: ApiTeacherAvailabilitySlot[] | null
  sessions?: ApiTeacherSessionsGroup | null
  audioPointsPerMinute?: number | null
  videoPointsPerMinute?: number | null
  rating?: number | null
  upcomingSessionsCount?: number | null
  completedSessionsCount?: number | null
  lastActivity?: string | null
  reviews?: ApiTeacherReviews | null
}

export interface ApiSubject {
  id: string
  name: string
  isActive: boolean
  createdAt?: string
}

export interface ApiTeachingLevel {
  id: string
  name: string
  isActive: boolean
  createdAt?: string
}

export interface TeacherAvailabilitySlotPayload {
  dayOfWeek: number
  startTime: string
  endTime: string
}

export interface CreateTeacherPayload {
  email: string
  password: string
  fullName: string
  phoneNumber: string
  nationalId: string
  dateOfBirth: string
  genderId: string
  academicStageId?: string | null
  educationSystemId?: string | null
  qualifications?: string
  yearsOfExperience?: number
  bio?: string
  history?: string
  isActive?: boolean
  isAvailable?: boolean
  subjectIds?: string[]
  teachingLevelIds?: string[]
  educationStageIds?: string[]
  nationalIdDocument?: File | null
  universityDegreeCertificate?: File | null
  availabilitySlotsJson?: string
}

export interface UpdateTeacherPayload {
  fullName: string
  phoneNumber: string
  nationalId: string
  dateOfBirth: string
  genderId: string
  academicStageId?: string | null
  educationSystemId?: string | null
  qualifications?: string
  yearsOfExperience?: number
  bio?: string
  history?: string
  isActive?: boolean
  isAvailable?: boolean
  subjectIds?: string[]
  teachingLevelIds?: string[]
  educationStageIds?: string[]
  nationalIdDocument?: File | null
  universityDegreeCertificate?: File | null
  availabilitySlotsJson?: string
}

export interface TeacherDuesTotals {
  teachers: number
  deliveredSessions: number
  deliveredMinutes: number
  grossAmount: number
  commissionAmount: number
  netAmount: number
}

export interface TeacherDuesItem {
  teacherId: string
  teacherName?: string | null
  costPerHour?: number | null
  applicationPercentage: number
  applicationPercentageSource?: string | null
  deliveredSessions: number
  deliveredMinutes: number
  deliveredHours: number
  grossAmount?: number | null
  commissionAmount?: number | null
  netAmount?: number | null
}

export interface TeacherDuesReport {
  from?: string | null
  to?: string | null
  totals: TeacherDuesTotals
  items: TeacherDuesItem[] | null
}

export interface TeacherDuesParams {
  from?: string
  to?: string
}

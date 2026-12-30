// Parent Portal API Types matching Backend Swagger Contract (/api/v1/mobile/parent/*)

export interface ParentHomeQueryParams {
  studentId?: string
  previewSize?: number
}

export interface ParentFinanceQueryParams {
  studentId?: string
}

// Shared Child DTO
export interface ParentApiChildDto {
  studentId: string
  studentCode?: string | null
  fullName?: string | null
  email?: string | null
  userName?: string | null
  dateOfBirth?: string | null
  academicStage?: string | null
  grade?: string | null
  educationSystem?: string | null
  isActive: boolean
  profilePhotoUrl?: string | null
}

// Shared Upcoming Exam DTO
export interface ParentApiUpcomingExamDto {
  id: string
  title?: string | null
  subjectName?: string | null
  subjects?: string[] | null
  startsAt?: string | null
  endsAt?: string | null
  durationMinutes: number
  examType?: string | null
  totalPoints: number
}

// Shared Exam Result Item DTO
export interface ParentApiExamResultItemDto {
  examId: string
  attemptId: string
  title?: string | null
  subjectName?: string | null
  subjects?: string[] | null
  earnedPoints: number
  totalPoints: number
  percentage: number
  completedAt?: string | null
  performanceLabel?: string | null
  performanceTier?: string | null
}

// Shared Subject Grade DTO
export interface ParentApiSubjectGradeDto {
  subjectId: string
  subjectName?: string | null
  score?: number | null
  maxScore: number
  completedExamsCount: number
  performanceLabel?: string | null
  performanceTier?: string | null
}

// 1. GET /api/v1/mobile/parent/home
export interface ParentHomeContextDto {
  id: string
  fullName?: string | null
  firstName?: string | null
  profilePhotoUrl?: string | null
}

export interface ParentAcademicSummaryDto {
  overallAveragePercent?: number | null
  subjectsCount: number
  performanceLabel?: string | null
  performanceTier?: string | null
  latestResultPercent?: number | null
  latestResultExamTitle?: string | null
  completedExamsCount: number
}

export interface ParentHomeResponse {
  parent: ParentHomeContextDto
  children?: ParentApiChildDto[] | null
  selectedStudentId?: string | null
  academicSummary: ParentAcademicSummaryDto
  totalUpcomingExamsCount: number
  upcomingExams?: ParentApiUpcomingExamDto[] | null
}

// 2. GET /api/v1/mobile/parent/me
export interface ParentMeResponse {
  id: string
  email?: string | null
  fullName?: string | null
  phoneNumber?: string | null
  roles?: string[] | null
  children?: ParentApiChildDto[] | null
}

// 3. GET /api/v1/mobile/parent/children -> ParentApiChildDto[]

// 4. GET /api/v1/mobile/parent/children/{studentId}
export interface ParentChildDetailsResponse {
  child: ParentApiChildDto
  overallAveragePercent?: number | null
  performanceLabel?: string | null
  performanceTier?: string | null
  subjects?: ParentApiSubjectGradeDto[] | null
}

// 5. GET /api/v1/mobile/parent/children/{studentId}/exams
export interface ParentChildExamsResponse {
  upcomingExams?: ParentApiUpcomingExamDto[] | null
  previousResults?: ParentApiExamResultItemDto[] | null
}

// 6. GET /api/v1/mobile/parent/children/{studentId}/exams/{examId}
export interface ParentExamResultDetailResponse {
  examId: string
  attemptId: string
  title?: string | null
  subjectName?: string | null
  subjects?: string[] | null
  completedAt?: string | null
  earnedPoints: number
  totalPoints: number
  percentage: number
  performanceLabel?: string | null
  performanceTier?: string | null
  correctAnswers: number
  wrongAnswers: number
  completionMinutes?: number | null
}

// 7. GET /api/v1/mobile/parent/finance
export interface ParentFinanceSummaryDto {
  totalFees: number
  paidAmount: number
  remainingAmount: number
  paymentStatus?: string | null
  currency?: string | null
}

export interface ParentPaymentHistoryItemDto {
  id: string
  reference?: string | null
  invoiceNumber?: string | null
  amount: number
  discountAmount: number
  currency?: string | null
  method?: string | null
  methodDisplay?: string | null
  status?: string | null
  paidAt: string
  studentId?: string | null
  studentName?: string | null
  itemDescription?: string | null
}

export interface ParentInvoiceItemDto {
  id: string
  invoiceNumber?: string | null
  amount: number
  discountAmount: number
  currency?: string | null
  status?: string | null
  issuedAt: string
  dueAt?: string | null
  studentId?: string | null
  studentName?: string | null
  itemDescription?: string | null
}

export interface ParentFinanceResponse {
  summary: ParentFinanceSummaryDto
  payments?: ParentPaymentHistoryItemDto[] | null
  invoices?: ParentInvoiceItemDto[] | null
}

// 8. PUT /api/v1/mobile/parent/me
export interface ParentUpdateProfilePayload {
  fullName?: string | null
  email?: string | null
  phoneNumber?: string | null
}

// 9. POST /api/v1/mobile/parent/me/change-password
export interface ParentChangePasswordPayload {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}

// 10. POST /api/v1/mobile/parent/auth/verify-child
export interface ParentVerifyChildPayload {
  studentCode: string
}

export interface ParentVerifiedChildResponse {
  studentId: string
  studentCode?: string | null
  fullName?: string | null
  email?: string | null
  dateOfBirth?: string | null
  academicStage?: string | null
  grade?: string | null
  educationSystem?: string | null
}

// 11. POST /api/v1/mobile/parent/children/link
export interface ParentLinkChildPayload {
  studentIdentifier: string
}

// 12. POST /api/v1/mobile/parent/children/create
export interface ParentCreateChildPayload {
  fullName: string
  dateOfBirth: string
  academicStageId: string
  gradeId: string
  educationSystemId: string
  loginIdentifier: string
  password: string
  genderId?: string | null
}

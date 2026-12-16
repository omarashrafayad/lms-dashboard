// Teacher Portal API Types matching Backend Contract

export interface TeacherPaginationParams {
  page?: number
  pageSize?: number
}

// Shared Teacher Session Item (used in /home and /sessions)
export interface TeacherApiSessionItem {
  sessionId: string
  title: string
  subjectName: string
  courseName: string
  studentId: string
  studentName: string
  studentCount: number
  scheduledStart: string
  scheduledEnd: string
  durationMinutes: number
  sessionType: string
  status: string
  displayStatus: string
  meetingUrl: string
  isJoinable: boolean
}

// Shared Teacher Transaction Item (used in /home, /finance, and /finance/transactions)
export interface TeacherApiTransactionItem {
  sessionId: string
  title: string
  subjectName: string
  courseName: string
  scheduledStart: string
  scheduledEnd: string
  durationMinutes: number
  amount: number
  status: string
}

// 1. /api/v1/mobile/teacher/home
export interface TeacherHomeProfile {
  id: string
  fullName: string
  firstName: string
  profilePhotoUrl: string | null
}

export interface TeacherHomeStats {
  upcomingSessions: number
  completedSessions: number
  availableBalance: number
}

export interface TeacherHomeResponse {
  teacher: TeacherHomeProfile
  liveSession: TeacherApiSessionItem | null
  stats: TeacherHomeStats
  activeAndUpcomingSessions: TeacherApiSessionItem[]
  latestTransactions: TeacherApiTransactionItem[]
}

// 2. /api/v1/mobile/teacher/sessions
export interface TeacherSessionsCounts {
  upcoming: number
  live: number
  completed: number
}

export interface TeacherSessionsResponse {
  period: string
  counts: TeacherSessionsCounts
  totalCount: number
  page: number
  pageSize: number
  sessions: TeacherApiSessionItem[]
}

// 3. /api/v1/mobile/teacher/finance
export interface TeacherFinanceResponse {
  totalEarnings: number
  availableBalance: number
  pendingAmount: number
  totalCount: number
  page: number
  pageSize: number
  transactions: TeacherApiTransactionItem[]
}

// 4. /api/v1/mobile/teacher/finance/transactions
export interface TeacherFinanceTransactionsResponse {
  items: TeacherApiTransactionItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

// 5. /api/v1/mobile/teacher/finance/transactions/{sessionId}
export interface TeacherTransactionDetailResponse {
  sessionId: string
  referenceNumber: string
  title: string
  subjectName: string
  courseName: string
  studentName: string
  sessionType: string
  notes: string
  scheduledStart: string
  scheduledEnd: string
  durationMinutes: number
  amount: number
  status: string
}

// 6. /api/v1/teachers/me
export interface TeacherMeSpecialization {
  subjectId: string
  subjectName: string
  teachingLevelId: string
  teachingLevelName: string
  academicStageId: string
  academicStageName: string
}

export interface TeacherMeAvailabilitySlot {
  id: string
  dayOfWeek: number
  startTime: string
  endTime: string
}

export interface TeacherMeSessionSummary {
  id: string
  title: string
  courseOrSubject: string
  studentName: string
  studentCount: number
  scheduledStart: string
  scheduledEnd: string
  durationMinutes: number
  sessionType: string
  status: string
  displayStatus: string
}

export interface TeacherMeResponse {
  id: string
  email: string
  fullName: string
  phoneNumber: string
  nationalId: string
  gender: string
  dateOfBirth: string
  educationStage: string
  educationSystem: string
  qualifications: string
  yearsOfExperience: number
  costPerHour: number
  applicationPercentage: number
  bio: string
  history: string
  isActive: boolean
  isAvailable: boolean
  profilePhotoUrl: string | null
  universityDegreeCertificateUrl: string | null
  nationalIdDocumentUrl: string | null
  createdAt: string
  role: string
  specializations: TeacherMeSpecialization[]
  availabilitySlots: TeacherMeAvailabilitySlot[]
  sessions: {
    upcomingCount: number
    previousCount: number
    upcoming: TeacherMeSessionSummary[]
    previous: TeacherMeSessionSummary[]
  }
  audioPointsPerMinute: number
  videoPointsPerMinute: number
}

// 7. GET & POST /api/v1/teachers/me/timeslots
export interface TeacherTimeSlotDto {
  id: string
  dayOfWeek: number
  dayName?: string | null
  startTime: string
  endTime: string
}

export interface TeacherTimeSlotsResponse {
  teacherId: string
  teacherName?: string | null
  timeSlots?: TeacherTimeSlotDto[] | null
}

export interface CreateTeacherTimeSlotItem {
  dayOfWeek: number
  startTime: string
  endTime: string
}

export interface AddTeacherTimeSlotsPayload {
  slots: CreateTeacherTimeSlotItem[]
}

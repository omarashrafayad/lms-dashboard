export type OverviewPeriod = "today" | "week" | "month" | "term"

export interface OverviewDateRange {
  fromUtc: string
  toUtc: string
  prevFromUtc: string
  prevToUtc: string
  weekStartUtc: string
  weekEndUtc: string
  timezone: string
}

export interface OverviewDataSources {
  identity: boolean
  curriculum: boolean
  content: boolean
  billing: boolean
}

export interface OverviewHeroData {
  activeTerm?: string | null
  activeLiveKitRooms: number
  collectedRevenueInPeriod: number
  currency?: string | null
  platformHealthPercent: number
}

export interface EnrolledStudentsKpi {
  total: number
  activeCount: number
  newInPeriod: number
  activeAccountsPercent: number
  growthPercent: number
  sparkline: number[]
}

export interface VerifiedFacultyKpi {
  total: number
  activeCount: number
  onlineCount: number
  avgSessionRating?: number | null
  growthPercent: number
  sparkline: number[]
}

export interface LinkedParentsKpi {
  total: number
  linkedFamiliesCount: number
  newInPeriod: number
  avgChildrenPerFamily: number
  growthPercent: number
  sparkline: number[]
}

export interface CollectedRevenueKpi {
  amount: number
  currency?: string | null
  growthPercent: number
  settledInvoicesCount: number
  sparkline: number[]
}

export interface LiveKitSessionsKpi {
  total: number
  completedCount: number
  liveNowCount: number
  attendanceRate: number
  growthPercent: number
  sparkline: number[]
}

export interface CoursesAndExamsKpi {
  coursesCount: number
  publishedCoursesCount: number
  examsCount: number
  publishedExamsCount: number
  passRate: number
  overallPassRate: number
  examAttemptsInPeriod: number
  growthPercent: number
  sparkline: number[]
}

export interface OverviewKpisData {
  enrolledStudents: EnrolledStudentsKpi
  verifiedFaculty: VerifiedFacultyKpi
  linkedParents: LinkedParentsKpi
  collectedRevenue: CollectedRevenueKpi
  liveKitSessions: LiveKitSessionsKpi
  coursesAndExams: CoursesAndExamsKpi
}

export interface RevenueChartPoint {
  bucketKey: string
  label: string
  revenue: number
  teacherDues: number
  net: number
  cumulativeRevenue: number
  cumulativeTeacherDues: number
  cumulativeNet: number
}

export interface OverviewRevenueChart {
  currency?: string | null
  periodTotalRevenue: number
  periodTotalTeacherDues: number
  periodNetRevenue: number
  points: RevenueChartPoint[]
}

export interface ActivePlanMixItem {
  planId?: string | null
  id?: string | null
  planName?: string | null
  name?: string | null
  tier?: string | null
  subscribersCount?: number | null
  subscribers?: number | null
  subscriptionsCount?: number | null
  activeSubscriptionsCount?: number | null
  revenue?: number | null
  amount?: number | null
  percentage?: number | null
}

export interface OverviewActivePlans {
  totalActiveSubscriptions: number
  totalActiveSubscribers: number
  totalRevenue: number
  currency?: string | null
  items: ActivePlanMixItem[]
}

export interface WeeklyLiveKitDay {
  date: string
  dayLabel: string
  completedCount: number
  scheduledCount: number
  totalCount: number
  privateCount: number
  groupCount: number
  attendanceRate: number
  avgRating?: number | null
  isSelected: boolean
}

export interface OverviewWeeklyLiveKitSessions {
  weekStartDate: string
  totalCompletedThisWeek: number
  weeklyAttendanceRate: number
  days: WeeklyLiveKitDay[]
}

export interface EducationSystemDistributionItem {
  educationSystemId?: string | null
  educationSystem?: string | null
  studentCount: number
  percentage: number
}

export interface StageBreakdownItem {
  academicStageId?: string | null
  stageName?: string | null
  studentCount: number
  percentage: number
}

export interface ExamRateItem {
  label?: string | null
  totalExams: number
  totalAttempts: number
  passedAttempts: number
  passRate: number
}

export interface OverviewEducationSystemsAndTracks {
  activeEducationSystemsCount: number
  totalEnrolledStudents: number
  mappedPercent: number
  systems: EducationSystemDistributionItem[]
  stageBreakdown: StageBreakdownItem[]
  examRates: ExamRateItem[]
}

export interface OverviewContentLibraryModule {
  totalAssets: number
  activePercent: number
  videosCount: number
  pdfsAndBooksCount: number
  quizzesCount: number
  lessonsCount: number
}

export interface OverviewAcademicAndTaxonomyModule {
  stagesCount: number
  curriculumCompletionPercent: number
  subjectsCount: number
  coursesCount: number
  smartExamsCount: number
  referenceDataSetsCount: number
}

export interface OverviewBillingAndPayoutsModule {
  paidPercent: number
  collectedRevenueMtd: number
  pendingInvoicesCount: number
  pendingInvoicesAmount: number
  subscribersCount: number
  teacherDuesMtd: number
  teacherDuesInPeriod: number
  activeCouponsCount: number
  currency?: string | null
}

export interface OverviewCmsNewsAndRbacModule {
  landingCmsStatus?: string | null
  bannersCount: number
  newsCount: number
  alertsCount: number
  rbacRolesCount: number
}

export interface OverviewModulesData {
  contentLibrary: OverviewContentLibraryModule
  academicAndTaxonomy: OverviewAcademicAndTaxonomyModule
  billingAndPayouts: OverviewBillingAndPayoutsModule
  cmsNewsAndRbac: OverviewCmsNewsAndRbacModule
}

export interface LiveOrUpcomingSessionItem {
  id: string
  sessionCode?: string | null
  sessionNumber?: string | null
  title?: string | null
  subjectName?: string | null
  subject?: string | null
  teacherName?: string | null
  studentName?: string | null
  audience?: string | null
  sessionType?: string | null
  timeSlot?: string | null
  formattedDateTime?: string | null
  scheduledStart?: string | null
  scheduledEnd?: string | null
  status?: string | null
  isLive?: boolean | null
  participantsCount?: number | null
  bookedCount?: number | null
  isPaid?: boolean | null
  paymentStatus?: string | null
}

export interface OverviewLiveAndUpcomingSessions {
  activeLiveRoomsCount: number
  items: LiveOrUpcomingSessionItem[]
}

export interface OverviewRecentStudent {
  id: string
  fullName?: string | null
  email?: string | null
  studentCode?: string | null
  academicStage?: string | null
  grade?: string | null
  educationSystem?: string | null
  planName?: string | null
  planTier?: string | null
  isActive: boolean
  createdAt: string
}

export interface OverviewRecentTeacher {
  id: string
  fullName?: string | null
  email?: string | null
  isActive: boolean
  isAvailable: boolean
  profilePhotoUrl?: string | null
  rating?: number | null
  createdAt: string
}

export interface OverviewRecentInvoice {
  id: string
  invoiceNumber?: string | null
  studentId?: string | null
  studentName?: string | null
  payerName?: string | null
  itemDescription?: string | null
  amount: number
  method?: string | null
  status?: string | null
  paidAt?: string | null
}

export interface OverviewRecentDirectoryAndBilling {
  students: OverviewRecentStudent[]
  teachers: OverviewRecentTeacher[]
  invoices: OverviewRecentInvoice[]
}

export interface DashboardOverviewResponse {
  period: OverviewPeriod | string
  periodLabel?: string | null
  currency?: string | null
  dateRange?: OverviewDateRange | null
  dataSources?: OverviewDataSources | null
  hero: OverviewHeroData
  kpis: OverviewKpisData
  revenueChart: OverviewRevenueChart
  activePlans: OverviewActivePlans
  weeklyLiveKitSessions: OverviewWeeklyLiveKitSessions
  educationSystemsAndTracks: OverviewEducationSystemsAndTracks
  modules: OverviewModulesData
  liveAndUpcomingSessions: OverviewLiveAndUpcomingSessions
  recentDirectoryAndBilling: OverviewRecentDirectoryAndBilling
}

export interface DashboardOverviewParams {
  period?: OverviewPeriod
  recentStudentsLimit?: number
  recentTeachersLimit?: number
  recentInvoicesLimit?: number
  upcomingSessionsLimit?: number
}

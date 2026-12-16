export interface LandingSocialLink {
  platform: string
  url: string
}

export interface LandingConfig {
  signInText?: string | null
  heroBullets?: string[] | null
  heroImageUrl?: string[] | string | null
  heroCardTopPill?: string | null
  heroCardFloatingBadgeTitle?: string | null
  heroCardFloatingBadgeSubtitle?: string | null
  heroCardBottomLabel?: string | null
  heroCardBottomCtaText?: string | null
  heroCardBottomMetricValue?: string | null
  heroCardBottomMetricLabel?: string | null
  tickerHeading?: string | null
  portalsBadge?: string | null
  portalsTitle?: string | null
  portalsSubtitle?: string | null
  instructorsBadge?: string | null
  instructorsTitle?: string | null
  instructorsSubtitle?: string | null
  instructorsAllPageBadge?: string | null
  instructorsAllPageTitle?: string | null
  instructorsAllPageSubtitle?: string | null
  coursesBadge?: string | null
  coursesTitle?: string | null
  coursesSubtitle?: string | null
  coursesCtaText?: string | null
  coursesAllPageBadge?: string | null
  coursesAllPageTitle?: string | null
  coursesAllPageSubtitle?: string | null
  capabilitiesBadge?: string | null
  capabilitiesTitle?: string | null
  capabilitiesSubtitle?: string | null
  workflowBadge?: string | null
  workflowTitle?: string | null
  workflowSubtitle?: string | null
  plansBadge?: string | null
  plansTitle?: string | null
  plansSubtitle?: string | null
  plansYearlyDiscountLabel?: string | null
  faqBadge?: string | null
  faqTitle?: string | null
  bottomCtaBadge?: string | null
  bottomCtaTitle?: string | null
  bottomCtaSubtitle?: string | null
  bottomCtaButtonText?: string | null
  bottomCtaButtonUrl?: string | null
  footerDescription?: string | null
  contactEmail?: string | null
  contactPhone?: string | null
  contactAddress?: string | null
  socialLinks?: LandingSocialLink[] | null
  mobileAppTitle?: string | null
  mobileAppDescription?: string | null
  appStoreUrl?: string | null
  googlePlayUrl?: string | null
  copyrightText?: string | null
}

export interface LandingStat {
  id: string
  value: string
  label: string
  order: number
  isActive: boolean
}

export interface LandingTickerItem {
  id: string
  title: string
  subtitle: string
  icon?: string | null
  order: number
  isActive: boolean
}

export interface LandingPortalMetric {
  value: string
  label: string
  color?: string | null
}

export interface LandingPortalPreviewItem {
  title: string
  subtitle: string
  statusText: string
  statusTone?: string | null
}

export interface LandingPortal {
  id: string
  key: string
  tabTitle: string
  tabSubtitle: string
  icon?: string | null
  badgeText: string
  headline: string
  description: string
  bullets: string[]
  ctaText: string
  ctaUrl?: string | null
  previewTitle: string
  previewSubtitle: string
  previewBadge?: string | null
  previewMetrics: LandingPortalMetric[]
  previewItems: LandingPortalPreviewItem[]
  order: number
  isActive: boolean
}

export interface LandingInstructorSpecialization {
  subjectId: string
  subjectName?: string | null
  teachingLevelId: string
  teachingLevelName?: string | null
  academicStageId: string
  academicStageName?: string | null
}

export interface LandingInstructor {
  id: string
  fullName: string
  email?: string | null
  phoneNumber?: string | null
  title?: string | null
  subjectName?: string | null
  profilePhotoUrl?: string | null
  isActive: boolean
  isAvailable?: boolean | null
  availabilityStatus?: string | null
  availabilitySlotsCount: number
  specializations?: LandingInstructorSpecialization[] | null
}

export interface LandingCourse {
  id: string
  name: string
  description?: string | null
  category?: string | null
  difficultyLevel?: string | null
  leadInstructor?: string | null
  instructionLanguage?: string | null
  targetAudience?: string | null
  prerequisites?: string | null
  estimatedDurationHours: number
  status?: string | null
  coverImageUrl?: string | null
  order: number
  createdAt?: string | null
}

export interface LandingCapability {
  id: string
  numberLabel: string
  categoryBadge: string
  icon?: string | null
  title: string
  description: string
  footerTag: string
  linkUrl?: string | null
  order: number
  isActive: boolean
}

export interface LandingWorkflowStep {
  id: string
  stepNumber: string
  icon?: string | null
  title: string
  description: string
  order: number
  isActive: boolean
}

export interface LandingPricingPlanFeature {
  id: string
  label: string
  isIncluded: boolean
  order: number
}

export interface LandingPricingPlan {
  id: string
  name: string
  tier?: string | null
  tagline?: string | null
  targetGradeLevel?: string | null
  gradeScope?: string | null
  gradeLabel?: string | null
  monthlyPrice: number
  annualPrice: number
  badgeLabel?: string | null
  liveSessionsPerMonth?: number | null
  examAccess?: string | null
  supportLevel?: string | null
  isActive: boolean
  order: number
  features?: LandingPricingPlanFeature[] | null
}

export interface LandingFaq {
  id: string
  question: string
  answer: string
  order: number
  isActive: boolean
}

export interface LandingPageResponse {
  config?: LandingConfig | null
  stats?: LandingStat[] | null
  tickerItems?: LandingTickerItem[] | null
  portals?: LandingPortal[] | null
  instructors?: LandingInstructor[] | null
  courses?: LandingCourse[] | null
  capabilities?: LandingCapability[] | null
  workflowSteps?: LandingWorkflowStep[] | null
  pricingPlans?: LandingPricingPlan[] | null
  faqs?: LandingFaq[] | null
}

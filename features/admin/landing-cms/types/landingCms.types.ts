// Admin Landing Page CMS Types matching /api/v1/landing/* Swagger Contract

export interface NavLinkDto {
  label?: string | null
  href?: string | null
}

export interface SocialLinkDto {
  platform?: string | null
  url?: string | null
}

export interface FooterLinkDto {
  label?: string | null
  href?: string | null
}

export interface FooterColumnDto {
  title?: string | null
  links?: FooterLinkDto[] | null
}

export interface PortalPreviewMetricDto {
  value?: string | null
  label?: string | null
  color?: string | null
}

export interface PortalPreviewItemDto {
  title?: string | null
  subtitle?: string | null
  statusText?: string | null
  statusTone?: string | null
}

export interface InstructorAvailabilitySlotDto {
  day?: string | null
  slots?: string[] | null
}

export interface CourseLessonDto {
  title?: string | null
  type?: string | null
  durationLabel?: string | null
}

export interface CourseUnitDto {
  unitTitle?: string | null
  lessons?: CourseLessonDto[] | null
}

// 1. Config
export interface LandingPageConfigDto {
  brandName?: string | null
  brandSubtitle?: string | null
  logoUrl?: string | null
  navLinks?: NavLinkDto[] | null
  signInText?: string | null
  signInUrl?: string | null
  signUpText?: string | null
  signUpUrl?: string | null
  heroBadge?: string | null
  heroTitle?: string | null
  heroHighlightedText?: string | null
  heroSubtitle?: string | null
  heroPrimaryCtaText?: string | null
  heroPrimaryCtaUrl?: string | null
  heroSecondaryCtaText?: string | null
  heroSecondaryCtaUrl?: string | null
  heroBullets?: string[] | null
  heroImageUrl?: string | null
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
  socialLinks?: SocialLinkDto[] | null
  footerColumns?: FooterColumnDto[] | null
  mobileAppTitle?: string | null
  mobileAppDescription?: string | null
  appStoreUrl?: string | null
  googlePlayUrl?: string | null
  copyrightText?: string | null
  legalLinks?: FooterLinkDto[] | null
}

// 2. Stats
export interface LandingStatDto {
  id: string
  value?: string | null
  label?: string | null
  order: number
  isActive: boolean
}

export interface UpsertLandingStatRequest {
  value?: string
  label?: string
  order: number
  isActive: boolean
}

// 3. Ticker Items
export interface LandingTickerItemDto {
  id: string
  title?: string | null
  subtitle?: string | null
  icon?: string | null
  order: number
  isActive: boolean
}

export interface UpsertLandingTickerItemRequest {
  title?: string
  subtitle?: string
  icon?: string
  order: number
  isActive: boolean
}

// 4. Portals
export interface LandingPortalDto {
  id: string
  key?: string | null
  tabTitle?: string | null
  tabSubtitle?: string | null
  icon?: string | null
  badgeText?: string | null
  headline?: string | null
  description?: string | null
  bullets?: string[] | null
  ctaText?: string | null
  ctaUrl?: string | null
  previewTitle?: string | null
  previewSubtitle?: string | null
  previewBadge?: string | null
  previewMetrics?: PortalPreviewMetricDto[] | null
  previewItems?: PortalPreviewItemDto[] | null
  order: number
  isActive: boolean
}

export interface UpsertLandingPortalRequest {
  key?: string
  tabTitle?: string
  tabSubtitle?: string
  icon?: string
  badgeText?: string
  headline?: string
  description?: string
  bullets?: string[]
  ctaText?: string
  ctaUrl?: string
  previewTitle?: string
  previewSubtitle?: string
  previewBadge?: string
  previewMetrics?: PortalPreviewMetricDto[]
  previewItems?: PortalPreviewItemDto[]
  order: number
  isActive: boolean
}

// 5. Instructors
export interface LandingInstructorDto {
  id: string
  name?: string | null
  title?: string | null
  subject?: string | null
  bio?: string | null
  imageUrl?: string | null
  rating: number
  reviewsCount: number
  experienceLabel?: string | null
  studentsCountLabel?: string | null
  liveSessionsCountLabel?: string | null
  pricePerSession: number
  currency?: string | null
  stages?: string[] | null
  systems?: string[] | null
  credentials?: string[] | null
  availability?: InstructorAvailabilitySlotDto[] | null
  isFeatured: boolean
  order: number
  isActive: boolean
}

export interface UpsertLandingInstructorRequest {
  name?: string
  title?: string
  subject?: string
  bio?: string
  imageUrl?: string
  rating: number
  reviewsCount: number
  experienceLabel?: string
  studentsCountLabel?: string
  liveSessionsCountLabel?: string
  pricePerSession: number
  currency?: string
  stages?: string[]
  systems?: string[]
  credentials?: string[]
  availability?: InstructorAvailabilitySlotDto[]
  isFeatured: boolean
  order: number
  isActive: boolean
}

export interface LandingInstructorDetailDto {
  instructor: LandingInstructorDto
  courses?: LandingCourseDto[] | null
}

// 6. Courses
export interface LandingCourseDto {
  id: string
  title?: string | null
  subject?: string | null
  trackBadge?: string | null
  gradeLabel?: string | null
  stageLabel?: string | null
  systemLabel?: string | null
  shortDescription?: string | null
  fullDescription?: string | null
  imageUrl?: string | null
  rating: number
  studentsCount: number
  lessonsCount: number
  totalHoursLabel?: string | null
  price: number
  originalPrice?: number | null
  currency?: string | null
  instructorId?: string | null
  instructorName?: string | null
  outcomes?: string[] | null
  curriculum?: CourseUnitDto[] | null
  isFeatured: boolean
  order: number
  isActive: boolean
}

export interface UpsertLandingCourseRequest {
  title?: string
  subject?: string
  trackBadge?: string
  gradeLabel?: string
  stageLabel?: string
  systemLabel?: string
  shortDescription?: string
  fullDescription?: string
  imageUrl?: string
  rating: number
  studentsCount: number
  lessonsCount: number
  totalHoursLabel?: string
  price: number
  originalPrice?: number | null
  currency?: string
  instructorId?: string | null
  instructorName?: string
  outcomes?: string[]
  curriculum?: CourseUnitDto[]
  isFeatured: boolean
  order: number
  isActive: boolean
}

export interface LandingCourseDetailDto {
  course: LandingCourseDto
  instructor: LandingInstructorDto | null
}

// 7. Capabilities
export interface LandingCapabilityDto {
  id: string
  numberLabel?: string | null
  categoryBadge?: string | null
  icon?: string | null
  title?: string | null
  description?: string | null
  footerTag?: string | null
  linkUrl?: string | null
  order: number
  isActive: boolean
}

export interface UpsertLandingCapabilityRequest {
  numberLabel?: string
  categoryBadge?: string
  icon?: string
  title?: string
  description?: string
  footerTag?: string
  linkUrl?: string
  order: number
  isActive: boolean
}

// 8. Workflow Steps
export interface LandingWorkflowStepDto {
  id: string
  stepNumber?: string | null
  icon?: string | null
  title?: string | null
  description?: string | null
  order: number
  isActive: boolean
}

export interface UpsertLandingWorkflowStepRequest {
  stepNumber?: string
  icon?: string
  title?: string
  description?: string
  order: number
  isActive: boolean
}

// 9. Pricing Plans
export interface LandingPricingPlanDto {
  id: string
  name?: string | null
  description?: string | null
  monthlyPrice: number
  yearlyPrice: number
  currency?: string | null
  periodLabel?: string | null
  isPopular: boolean
  popularBadgeText?: string | null
  features?: string[] | null
  ctaText?: string | null
  ctaUrl?: string | null
  order: number
  isActive: boolean
}

export interface UpsertLandingPricingPlanRequest {
  name?: string
  description?: string
  monthlyPrice: number
  yearlyPrice: number
  currency?: string
  periodLabel?: string
  isPopular: boolean
  popularBadgeText?: string
  features?: string[]
  ctaText?: string
  ctaUrl?: string
  order: number
  isActive: boolean
}

// 10. FAQs
export interface LandingFaqDto {
  id: string
  question?: string | null
  answer?: string | null
  order: number
  isActive: boolean
}

export interface UpsertLandingFaqRequest {
  question?: string
  answer?: string
  order: number
  isActive: boolean
}

// Query filter params
export interface LandingCatalogQueryParams {
  subject?: string
  search?: string
  featuredOnly?: boolean
  includeInactive?: boolean
}

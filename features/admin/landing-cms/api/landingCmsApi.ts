import clientAxios from "@/lib/axios/clientAxios"
import {
  LandingCapabilityDto,
  LandingCatalogQueryParams,
  LandingCourseDetailDto,
  LandingCourseDto,
  LandingFaqDto,
  LandingInstructorDetailDto,
  LandingInstructorDto,
  LandingPageConfigDto,
  LandingPortalDto,
  LandingPricingPlanDto,
  LandingStatDto,
  LandingTickerItemDto,
  LandingWorkflowStepDto,
  UpsertLandingCapabilityRequest,
  UpsertLandingCourseRequest,
  UpsertLandingFaqRequest,
  UpsertLandingInstructorRequest,
  UpsertLandingPortalRequest,
  UpsertLandingPricingPlanRequest,
  UpsertLandingStatRequest,
  UpsertLandingTickerItemRequest,
  UpsertLandingWorkflowStepRequest,
} from "../types/landingCms.types"

const API_BASE = "https://lmssiteapi.runasp.net/api/v1"

const unwrap = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data) as T
}

const unwrapArray = <T>(res: { data: any }): T[] => {
  const data = unwrap<T[] | { items?: T[] }>(res)
  if (Array.isArray(data)) return data
  return data?.items ?? []
}

// ==================== 1. CONFIG ====================
export const getLandingConfig = async (): Promise<LandingPageConfigDto> => {
  const res = await clientAxios.get("/landing/config")
  return unwrap<LandingPageConfigDto>(res)
}

export const createLandingConfig = async (
  payload: LandingPageConfigDto
): Promise<LandingPageConfigDto> => {
  const res = await clientAxios.post("/landing/config", payload)
  return unwrap<LandingPageConfigDto>(res)
}

export const updateLandingConfig = async (
  payload: LandingPageConfigDto
): Promise<LandingPageConfigDto> => {
  const res = await clientAxios.put("/landing/config", payload)
  return unwrap<LandingPageConfigDto>(res)
}

// ==================== 2. STATS ====================
export const getLandingStats = async (
  includeInactive = true
): Promise<LandingStatDto[]> => {
  const res = await clientAxios.get("/landing/stats", {
    params: { includeInactive },
  })
  return unwrapArray<LandingStatDto>(res)
}

export const createLandingStat = async (
  payload: UpsertLandingStatRequest
): Promise<LandingStatDto> => {
  const res = await clientAxios.post("/landing/stats", payload)
  return unwrap<LandingStatDto>(res)
}

export const updateLandingStat = async (
  id: string,
  payload: UpsertLandingStatRequest
): Promise<LandingStatDto> => {
  const res = await clientAxios.put(`/landing/stats/${id}`, payload)
  return unwrap<LandingStatDto>(res)
}

export const deleteLandingStat = async (id: string): Promise<void> => {
  await clientAxios.delete(`/landing/stats/${id}`)
}

// ==================== 3. TICKER ITEMS ====================
export const getLandingTickerItems = async (
  includeInactive = true
): Promise<LandingTickerItemDto[]> => {
  const res = await clientAxios.get("/landing/ticker-items", {
    params: { includeInactive },
  })
  return unwrapArray<LandingTickerItemDto>(res)
}

export const createLandingTickerItem = async (
  payload: UpsertLandingTickerItemRequest
): Promise<LandingTickerItemDto> => {
  const res = await clientAxios.post("/landing/ticker-items", payload)
  return unwrap<LandingTickerItemDto>(res)
}

export const updateLandingTickerItem = async (
  id: string,
  payload: UpsertLandingTickerItemRequest
): Promise<LandingTickerItemDto> => {
  const res = await clientAxios.put(`/landing/ticker-items/${id}`, payload)
  return unwrap<LandingTickerItemDto>(res)
}

export const deleteLandingTickerItem = async (id: string): Promise<void> => {
  await clientAxios.delete(`/landing/ticker-items/${id}`)
}

// ==================== 4. PORTALS ====================
export const getLandingPortals = async (
  includeInactive = true
): Promise<LandingPortalDto[]> => {
  const res = await clientAxios.get("/landing/portals", {
    params: { includeInactive },
  })
  return unwrapArray<LandingPortalDto>(res)
}

export const getLandingPortalById = async (
  id: string
): Promise<LandingPortalDto> => {
  const res = await clientAxios.get(`/landing/portals/${id}`)
  return unwrap<LandingPortalDto>(res)
}

export const createLandingPortal = async (
  payload: UpsertLandingPortalRequest
): Promise<LandingPortalDto> => {
  const res = await clientAxios.post("/landing/portals", payload)
  return unwrap<LandingPortalDto>(res)
}

export const updateLandingPortal = async (
  id: string,
  payload: UpsertLandingPortalRequest
): Promise<LandingPortalDto> => {
  const res = await clientAxios.put(`/landing/portals/${id}`, payload)
  return unwrap<LandingPortalDto>(res)
}

export const deleteLandingPortal = async (id: string): Promise<void> => {
  await clientAxios.delete(`/landing/portals/${id}`)
}

// ==================== 5. INSTRUCTORS ====================
export const getLandingInstructors = async (
  params: LandingCatalogQueryParams = { includeInactive: true }
): Promise<LandingInstructorDto[]> => {
  const res = await clientAxios.get("/landing/instructors", { params })
  return unwrapArray<LandingInstructorDto>(res)
}

export const getLandingInstructorById = async (
  id: string
): Promise<LandingInstructorDetailDto> => {
  const res = await clientAxios.get(`/landing/instructors/${id}`)
  return unwrap<LandingInstructorDetailDto>(res)
}

export const createLandingInstructor = async (
  payload: UpsertLandingInstructorRequest
): Promise<LandingInstructorDto> => {
  const res = await clientAxios.post("/landing/instructors", payload)
  return unwrap<LandingInstructorDto>(res)
}

export const updateLandingInstructor = async (
  id: string,
  payload: UpsertLandingInstructorRequest
): Promise<LandingInstructorDto> => {
  const res = await clientAxios.put(`/landing/instructors/${id}`, payload)
  return unwrap<LandingInstructorDto>(res)
}

export const deleteLandingInstructor = async (id: string): Promise<void> => {
  await clientAxios.delete(`/landing/instructors/${id}`)
}

export const uploadLandingInstructorImage = async (
  id: string,
  file: File
): Promise<LandingInstructorDto> => {
  const formData = new FormData()
  formData.append("image", file)
  const res = await clientAxios.post(`/landing/instructors/${id}/image`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return unwrap<LandingInstructorDto>(res)
}

export const getLandingInstructorImageUrl = (id: string) =>
  `${API_BASE}/landing/instructors/${id}/image`

// ==================== 6. COURSES ====================
export const getLandingCourses = async (
  params: LandingCatalogQueryParams = { includeInactive: true }
): Promise<LandingCourseDto[]> => {
  const res = await clientAxios.get("/landing/courses", { params })
  return unwrapArray<LandingCourseDto>(res)
}

export const getLandingCourseById = async (
  id: string
): Promise<LandingCourseDetailDto> => {
  const res = await clientAxios.get(`/landing/courses/${id}`)
  return unwrap<LandingCourseDetailDto>(res)
}

export const createLandingCourse = async (
  payload: UpsertLandingCourseRequest
): Promise<LandingCourseDto> => {
  const res = await clientAxios.post("/landing/courses", payload)
  return unwrap<LandingCourseDto>(res)
}

export const updateLandingCourse = async (
  id: string,
  payload: UpsertLandingCourseRequest
): Promise<LandingCourseDto> => {
  const res = await clientAxios.put(`/landing/courses/${id}`, payload)
  return unwrap<LandingCourseDto>(res)
}

export const deleteLandingCourse = async (id: string): Promise<void> => {
  await clientAxios.delete(`/landing/courses/${id}`)
}

export const uploadLandingCourseImage = async (
  id: string,
  file: File
): Promise<LandingCourseDto> => {
  const formData = new FormData()
  formData.append("image", file)
  const res = await clientAxios.post(`/landing/courses/${id}/image`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return unwrap<LandingCourseDto>(res)
}

export const getLandingCourseImageUrl = (id: string) =>
  `${API_BASE}/landing/courses/${id}/image`

// ==================== 7. CAPABILITIES ====================
export const getLandingCapabilities = async (
  includeInactive = true
): Promise<LandingCapabilityDto[]> => {
  const res = await clientAxios.get("/landing/capabilities", {
    params: { includeInactive },
  })
  return unwrapArray<LandingCapabilityDto>(res)
}

export const createLandingCapability = async (
  payload: UpsertLandingCapabilityRequest
): Promise<LandingCapabilityDto> => {
  const res = await clientAxios.post("/landing/capabilities", payload)
  return unwrap<LandingCapabilityDto>(res)
}

export const updateLandingCapability = async (
  id: string,
  payload: UpsertLandingCapabilityRequest
): Promise<LandingCapabilityDto> => {
  const res = await clientAxios.put(`/landing/capabilities/${id}`, payload)
  return unwrap<LandingCapabilityDto>(res)
}

export const deleteLandingCapability = async (id: string): Promise<void> => {
  await clientAxios.delete(`/landing/capabilities/${id}`)
}

// ==================== 8. WORKFLOW STEPS ====================
export const getLandingWorkflowSteps = async (
  includeInactive = true
): Promise<LandingWorkflowStepDto[]> => {
  const res = await clientAxios.get("/landing/workflow-steps", {
    params: { includeInactive },
  })
  return unwrapArray<LandingWorkflowStepDto>(res)
}

export const createLandingWorkflowStep = async (
  payload: UpsertLandingWorkflowStepRequest
): Promise<LandingWorkflowStepDto> => {
  const res = await clientAxios.post("/landing/workflow-steps", payload)
  return unwrap<LandingWorkflowStepDto>(res)
}

export const updateLandingWorkflowStep = async (
  id: string,
  payload: UpsertLandingWorkflowStepRequest
): Promise<LandingWorkflowStepDto> => {
  const res = await clientAxios.put(`/landing/workflow-steps/${id}`, payload)
  return unwrap<LandingWorkflowStepDto>(res)
}

export const deleteLandingWorkflowStep = async (id: string): Promise<void> => {
  await clientAxios.delete(`/landing/workflow-steps/${id}`)
}

// ==================== 9. PLANS ====================
export const getLandingPlans = async (
  includeInactive = true
): Promise<LandingPricingPlanDto[]> => {
  const res = await clientAxios.get("/landing/plans", {
    params: { includeInactive },
  })
  return unwrapArray<LandingPricingPlanDto>(res)
}

export const createLandingPlan = async (
  payload: UpsertLandingPricingPlanRequest
): Promise<LandingPricingPlanDto> => {
  const res = await clientAxios.post("/landing/plans", payload)
  return unwrap<LandingPricingPlanDto>(res)
}

export const updateLandingPlan = async (
  id: string,
  payload: UpsertLandingPricingPlanRequest
): Promise<LandingPricingPlanDto> => {
  const res = await clientAxios.put(`/landing/plans/${id}`, payload)
  return unwrap<LandingPricingPlanDto>(res)
}

export const deleteLandingPlan = async (id: string): Promise<void> => {
  await clientAxios.delete(`/landing/plans/${id}`)
}

// ==================== 10. FAQS ====================
export const getLandingFaqs = async (
  includeInactive = true
): Promise<LandingFaqDto[]> => {
  const res = await clientAxios.get("/landing/faqs", {
    params: { includeInactive },
  })
  return unwrapArray<LandingFaqDto>(res)
}

export const createLandingFaq = async (
  payload: UpsertLandingFaqRequest
): Promise<LandingFaqDto> => {
  const res = await clientAxios.post("/landing/faqs", payload)
  return unwrap<LandingFaqDto>(res)
}

export const updateLandingFaq = async (
  id: string,
  payload: UpsertLandingFaqRequest
): Promise<LandingFaqDto> => {
  const res = await clientAxios.put(`/landing/faqs/${id}`, payload)
  return unwrap<LandingFaqDto>(res)
}

export const deleteLandingFaq = async (id: string): Promise<void> => {
  await clientAxios.delete(`/landing/faqs/${id}`)
}

// ==================== 11. MEDIA ====================
export const uploadLandingMedia = async (
  file: File
): Promise<{ path?: string; url?: string; imageUrl?: string; [key: string]: any }> => {
  const formData = new FormData()
  formData.append("file", file)
  const res = await clientAxios.post("/landing/media", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return unwrap(res)
}

export const getLandingMediaUrl = (path?: string | null): string => {
  if (!path) return ""
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) {
    return path
  }
  return `${API_BASE}/landing/media?path=${encodeURIComponent(path)}`
}

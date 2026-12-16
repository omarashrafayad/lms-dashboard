"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createLandingCapability,
  createLandingConfig,
  createLandingCourse,
  createLandingFaq,
  createLandingInstructor,
  createLandingPlan,
  createLandingPortal,
  createLandingStat,
  createLandingTickerItem,
  createLandingWorkflowStep,
  deleteLandingCapability,
  deleteLandingCourse,
  deleteLandingFaq,
  deleteLandingInstructor,
  deleteLandingPlan,
  deleteLandingPortal,
  deleteLandingStat,
  deleteLandingTickerItem,
  deleteLandingWorkflowStep,
  getLandingCapabilities,
  getLandingConfig,
  getLandingCourseById,
  getLandingCourses,
  getLandingFaqs,
  getLandingInstructorById,
  getLandingInstructors,
  getLandingPlans,
  getLandingPortalById,
  getLandingPortals,
  getLandingStats,
  getLandingTickerItems,
  getLandingWorkflowSteps,
  updateLandingCapability,
  updateLandingConfig,
  updateLandingCourse,
  updateLandingFaq,
  updateLandingInstructor,
  updateLandingPlan,
  updateLandingPortal,
  updateLandingStat,
  updateLandingTickerItem,
  updateLandingWorkflowStep,
  uploadLandingCourseImage,
  uploadLandingInstructorImage,
  uploadLandingMedia,
} from "../api/landingCmsApi"
import {
  LandingCatalogQueryParams,
  LandingPageConfigDto,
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

// ==================== 1. CONFIG ====================
export const useLandingConfig = () =>
  useQuery({
    queryKey: ["landing-cms", "config"],
    queryFn: () => getLandingConfig(),
  })

export const useSaveLandingConfig = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      payload,
      isNew,
    }: {
      payload: LandingPageConfigDto
      isNew?: boolean
    }) => (isNew ? createLandingConfig(payload) : updateLandingConfig(payload)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["landing-cms", "config"] })
    },
  })
}

// ==================== 2. STATS ====================
export const useLandingStats = () =>
  useQuery({
    queryKey: ["landing-cms", "stats"],
    queryFn: () => getLandingStats(true),
  })

export const useCreateLandingStat = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertLandingStatRequest) =>
      createLandingStat(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["landing-cms", "stats"] }),
  })
}

export const useUpdateLandingStat = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpsertLandingStatRequest
    }) => updateLandingStat(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["landing-cms", "stats"] }),
  })
}

export const useDeleteLandingStat = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLandingStat(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["landing-cms", "stats"] }),
  })
}

// ==================== 3. TICKER ITEMS ====================
export const useLandingTickerItems = () =>
  useQuery({
    queryKey: ["landing-cms", "ticker-items"],
    queryFn: () => getLandingTickerItems(true),
  })

export const useCreateLandingTickerItem = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertLandingTickerItemRequest) =>
      createLandingTickerItem(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "ticker-items"] }),
  })
}

export const useUpdateLandingTickerItem = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpsertLandingTickerItemRequest
    }) => updateLandingTickerItem(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "ticker-items"] }),
  })
}

export const useDeleteLandingTickerItem = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLandingTickerItem(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "ticker-items"] }),
  })
}

// ==================== 4. PORTALS ====================
export const useLandingPortals = () =>
  useQuery({
    queryKey: ["landing-cms", "portals"],
    queryFn: () => getLandingPortals(true),
  })

export const useLandingPortalById = (id?: string | null) =>
  useQuery({
    queryKey: ["landing-cms", "portals", id],
    queryFn: () => getLandingPortalById(id!),
    enabled: Boolean(id),
  })

export const useCreateLandingPortal = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertLandingPortalRequest) =>
      createLandingPortal(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "portals"] }),
  })
}

export const useUpdateLandingPortal = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpsertLandingPortalRequest
    }) => updateLandingPortal(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "portals"] }),
  })
}

export const useDeleteLandingPortal = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLandingPortal(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "portals"] }),
  })
}

// ==================== 5. INSTRUCTORS ====================
export const useLandingInstructors = (
  params: LandingCatalogQueryParams = { includeInactive: true }
) =>
  useQuery({
    queryKey: ["landing-cms", "instructors", params],
    queryFn: () => getLandingInstructors(params),
  })

export const useLandingInstructorById = (id?: string | null) =>
  useQuery({
    queryKey: ["landing-cms", "instructors", id],
    queryFn: () => getLandingInstructorById(id!),
    enabled: Boolean(id),
  })

export const useCreateLandingInstructor = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertLandingInstructorRequest) =>
      createLandingInstructor(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "instructors"] }),
  })
}

export const useUpdateLandingInstructor = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpsertLandingInstructorRequest
    }) => updateLandingInstructor(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "instructors"] }),
  })
}

export const useDeleteLandingInstructor = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLandingInstructor(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "instructors"] }),
  })
}

export const useUploadLandingInstructorImage = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      uploadLandingInstructorImage(id, file),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "instructors"] }),
  })
}

// ==================== 6. COURSES ====================
export const useLandingCourses = (
  params: LandingCatalogQueryParams = { includeInactive: true }
) =>
  useQuery({
    queryKey: ["landing-cms", "courses", params],
    queryFn: () => getLandingCourses(params),
  })

export const useLandingCourseById = (id?: string | null) =>
  useQuery({
    queryKey: ["landing-cms", "courses", id],
    queryFn: () => getLandingCourseById(id!),
    enabled: Boolean(id),
  })

export const useCreateLandingCourse = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertLandingCourseRequest) =>
      createLandingCourse(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "courses"] }),
  })
}

export const useUpdateLandingCourse = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpsertLandingCourseRequest
    }) => updateLandingCourse(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "courses"] }),
  })
}

export const useDeleteLandingCourse = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLandingCourse(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "courses"] }),
  })
}

export const useUploadLandingCourseImage = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      uploadLandingCourseImage(id, file),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "courses"] }),
  })
}

// ==================== 7. CAPABILITIES ====================
export const useLandingCapabilities = () =>
  useQuery({
    queryKey: ["landing-cms", "capabilities"],
    queryFn: () => getLandingCapabilities(true),
  })

export const useCreateLandingCapability = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertLandingCapabilityRequest) =>
      createLandingCapability(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "capabilities"] }),
  })
}

export const useUpdateLandingCapability = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpsertLandingCapabilityRequest
    }) => updateLandingCapability(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "capabilities"] }),
  })
}

export const useDeleteLandingCapability = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLandingCapability(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "capabilities"] }),
  })
}

// ==================== 8. WORKFLOW STEPS ====================
export const useLandingWorkflowSteps = () =>
  useQuery({
    queryKey: ["landing-cms", "workflow-steps"],
    queryFn: () => getLandingWorkflowSteps(true),
  })

export const useCreateLandingWorkflowStep = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertLandingWorkflowStepRequest) =>
      createLandingWorkflowStep(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "workflow-steps"] }),
  })
}

export const useUpdateLandingWorkflowStep = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpsertLandingWorkflowStepRequest
    }) => updateLandingWorkflowStep(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "workflow-steps"] }),
  })
}

export const useDeleteLandingWorkflowStep = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLandingWorkflowStep(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "workflow-steps"] }),
  })
}

// ==================== 9. PLANS ====================
export const useLandingPlans = () =>
  useQuery({
    queryKey: ["landing-cms", "plans"],
    queryFn: () => getLandingPlans(true),
  })

export const useCreateLandingPlan = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertLandingPricingPlanRequest) =>
      createLandingPlan(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "plans"] }),
  })
}

export const useUpdateLandingPlan = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpsertLandingPricingPlanRequest
    }) => updateLandingPlan(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "plans"] }),
  })
}

export const useDeleteLandingPlan = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLandingPlan(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "plans"] }),
  })
}

// ==================== 10. FAQS ====================
export const useLandingFaqs = () =>
  useQuery({
    queryKey: ["landing-cms", "faqs"],
    queryFn: () => getLandingFaqs(true),
  })

export const useCreateLandingFaq = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertLandingFaqRequest) => createLandingFaq(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "faqs"] }),
  })
}

export const useUpdateLandingFaq = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpsertLandingFaqRequest
    }) => updateLandingFaq(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "faqs"] }),
  })
}

export const useDeleteLandingFaq = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLandingFaq(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["landing-cms", "faqs"] }),
  })
}

// ==================== 11. MEDIA ====================
export const useUploadLandingMedia = () =>
  useMutation({
    mutationFn: (file: File) => uploadLandingMedia(file),
  })

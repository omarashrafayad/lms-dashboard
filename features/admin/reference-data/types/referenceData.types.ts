export interface Gender {
  id: string
  name: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string | null
}

export interface EducationSystem {
  id: string
  name: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string | null
}

export interface AcademicStage {
  id: string
  name: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string | null
}

export interface Grade {
  id: string
  name: string
  academicStageId: string
  academicStage?: AcademicStage | { id: string; name: string } | null
  isActive?: boolean
  createdAt?: string
  updatedAt?: string | null
}

export interface Term {
  id: string
  name: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string | null
}

export interface TeachingLevel {
  id: string
  name: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string | null
}

export interface CourseCategoryItem {
  id: string
  name: string
  description?: string | null
  isActive?: boolean
  order?: number
  createdAt?: string
  updatedAt?: string | null
}

export interface CreateCourseCategoryPayload {
  name: string
  description?: string
  isActive: boolean
  order: number
}

export interface UpdateCourseCategoryPayload {
  name: string
  description?: string
  isActive: boolean
  order: number
}

export interface CreateReferenceDataPayload {
  name: string
  isActive: boolean
}

export interface UpdateReferenceDataPayload {
  name: string
  isActive: boolean
}

export interface CreateGradePayload {
  name: string
  academicStageId: string
  isActive: boolean
}

export interface UpdateGradePayload {
  name: string
  academicStageId: string
  isActive: boolean
}

export type ReferenceDataTab =
  | "academic-stages"
  | "education-systems"
  | "grades"
  | "genders"
  | "terms"
  | "teaching-levels"
  | "course-categories"

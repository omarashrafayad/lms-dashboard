export interface PrivacyPolicyItem {
  id: string
  title?: string | null
  summary?: string | null
  content?: string | null
  version?: string | null
  order: number
  effectiveDate?: string | null
  isPublished: boolean
  publishedAt?: string | null
  createdAt: string
  updatedAt?: string | null
}

export interface PrivacyPolicyPagedResponse {
  items: PrivacyPolicyItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

export interface PrivacyPolicyQueryParams {
  page?: number
  pageSize?: number
  published?: boolean
  search?: string
}

export interface PrivacyPolicyFilterState {
  search: string
  status: "all" | "published" | "draft"
}

export interface SavePrivacyPolicyPayload {
  title: string
  content: string
  summary?: string | null
  version?: string | null
  order: number
  effectiveDate?: string | null
  isPublished: boolean
}

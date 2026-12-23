export interface NewsItem {
  id: string
  title: string
  summary?: string | null
  content: string
  imageUrl?: string | null
  isPublished: boolean
  publishedAt?: string | null
  createdAt: string
  updatedAt?: string | null
}

export interface NewsBriefItem {
  id: string
  title: string
  summary?: string | null
  imageUrl?: string | null
  publishedAt?: string | null
  createdAt: string
}

export interface NewsPagedResponse {
  items: NewsItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

export interface NewsQueryParams {
  page?: number
  pageSize?: number
  published?: boolean
  search?: string
}

export interface NewsFilterState {
  search: string
  status: "all" | "published" | "draft"
}

export interface SaveNewsPayload {
  title: string
  content: string
  summary?: string
  imageUrl?: string
  isPublished: boolean
  image?: File | null
}

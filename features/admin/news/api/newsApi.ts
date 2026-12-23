import clientAxios from "@/lib/axios/clientAxios"
import {
  NewsItem,
  NewsBriefItem,
  NewsPagedResponse,
  NewsQueryParams,
  SaveNewsPayload,
} from "../types/news.types"

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://lmssiteapi.runasp.net/api/v1"
).replace(/\/+$/, "")

const API_ORIGIN = API_BASE.replace(/\/api\/v1$/i, "")

/**
 * Resolves the display image URL for a news article.
 * Supports absolute URLs, relative API paths, and the dedicated GET /api/v1/content/news/{newsId}/image endpoint.
 */
export function resolveNewsImageUrl(
  newsId: string,
  imageUrl?: string | null
): string {
  if (imageUrl && imageUrl.trim()) {
    const trimmed = imageUrl.trim()
    if (/^https?:\/\//i.test(trimmed)) return trimmed
    if (trimmed.startsWith("/")) return `${API_ORIGIN}${trimmed}`
    return `${API_ORIGIN}/${trimmed}`
  }
  return `${API_BASE}/content/news/${newsId}/image`
}

function buildNewsFormData(payload: SaveNewsPayload | FormData): FormData {
  if (payload instanceof FormData) return payload

  const formData = new FormData()
  formData.append("Title", payload.title.trim())
  formData.append("Content", payload.content.trim())
  formData.append("Summary", payload.summary ? payload.summary.trim() : "")
  if (payload.imageUrl && payload.imageUrl.trim()) {
    formData.append("ImageUrl", payload.imageUrl.trim())
  }
  formData.append("IsPublished", String(Boolean(payload.isPublished)))
  if (payload.image) {
    formData.append("image", payload.image)
  }
  return formData
}

export const getNewsList = async (
  params: NewsQueryParams = {}
): Promise<NewsPagedResponse> => {
  const queryParams: Record<string, string | number | boolean> = {}
  if (params.page !== undefined) queryParams.page = params.page
  if (params.pageSize !== undefined) queryParams.pageSize = params.pageSize
  if (params.published !== undefined) queryParams.published = params.published

  const res = await clientAxios.get("/content/news", {
    params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
  })

  const raw = res.data?.data ?? res.data
  const page = raw?.page ?? params.page ?? 1
  const pageSize = raw?.pageSize ?? params.pageSize ?? 20

  const rawItems: NewsItem[] = Array.isArray(raw?.items)
    ? raw.items
    : Array.isArray(raw)
    ? raw
    : []

  const search = params.search?.trim().toLowerCase()
  const filteredItems = search
    ? rawItems.filter(
        (item) =>
          item.title?.toLowerCase().includes(search) ||
          item.summary?.toLowerCase().includes(search) ||
          item.content?.toLowerCase().includes(search)
      )
    : rawItems

  const totalCount = search
    ? filteredItems.length
    : typeof raw?.totalCount === "number"
    ? raw.totalCount
    : filteredItems.length

  const totalPages =
    !search && typeof raw?.totalPages === "number"
      ? raw.totalPages
      : Math.max(1, Math.ceil(totalCount / pageSize))

  return {
    items: filteredItems,
    totalCount,
    page,
    pageSize,
    totalPages,
  }
}

export const getLatestNews = async (limit = 5): Promise<NewsBriefItem[]> => {
  const res = await clientAxios.get("/content/news/latest", {
    params: limit > 0 ? { limit } : undefined,
  })
  const raw = res.data?.data ?? res.data
  if (Array.isArray(raw)) return raw
  if (Array.isArray(raw?.items)) return raw.items
  return []
}

export const getNewsById = async (newsId: string): Promise<NewsItem> => {
  const res = await clientAxios.get(`/content/news/${newsId}`)
  return res.data?.data ?? res.data
}

export const createNews = async (
  payload: SaveNewsPayload | FormData
): Promise<NewsItem> => {
  const body = buildNewsFormData(payload)
  const res = await clientAxios.post("/content/news", body, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return res.data?.data ?? res.data
}

export const updateNews = async (
  newsId: string,
  payload: SaveNewsPayload | FormData
): Promise<NewsItem> => {
  const body = buildNewsFormData(payload)
  const res = await clientAxios.put(`/content/news/${newsId}`, body, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return res.data?.data ?? res.data
}

export const deleteNews = async (newsId: string): Promise<void> => {
  await clientAxios.delete(`/content/news/${newsId}`)
}

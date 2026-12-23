"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  getNewsList,
  getLatestNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
} from "../api/newsApi"
import { NewsQueryParams, SaveNewsPayload } from "../types/news.types"

export const NEWS_QUERY_KEYS = {
  all: ["admin-news"] as const,
  list: (params: NewsQueryParams) => ["admin-news", "list", params] as const,
  latest: (limit: number) => ["admin-news", "latest", limit] as const,
  detail: (newsId: string) => ["admin-news", "detail", newsId] as const,
}

export const useNewsList = (params: NewsQueryParams = {}) => {
  return useQuery({
    queryKey: NEWS_QUERY_KEYS.list(params),
    queryFn: () => getNewsList(params),
  })
}

export const useLatestNews = (limit = 4) => {
  return useQuery({
    queryKey: NEWS_QUERY_KEYS.latest(limit),
    queryFn: () => getLatestNews(limit),
  })
}

export const useNewsDetail = (
  newsId: string,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: NEWS_QUERY_KEYS.detail(newsId),
    queryFn: () => getNewsById(newsId),
    enabled:
      options?.enabled !== undefined
        ? options.enabled && Boolean(newsId)
        : Boolean(newsId),
  })
}

export const useCreateNews = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: SaveNewsPayload | FormData) => createNews(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NEWS_QUERY_KEYS.all })
    },
  })
}

export const useUpdateNews = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      newsId,
      data,
    }: {
      newsId: string
      data: SaveNewsPayload | FormData
    }) => updateNews(newsId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: NEWS_QUERY_KEYS.all })
      queryClient.invalidateQueries({
        queryKey: NEWS_QUERY_KEYS.detail(variables.newsId),
      })
    },
  })
}

export const useDeleteNews = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (newsId: string) => deleteNews(newsId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NEWS_QUERY_KEYS.all })
    },
  })
}

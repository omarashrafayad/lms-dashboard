"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Newspaper,
  Search,
  Calendar,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { useStudentNews } from "../hooks/useStudentPortal"
import { StudentNewsItem } from "../types/studentApi.types"

export function StudentNewsView() {
  const router = useRouter()
  const [page, setPage] = React.useState(1)
  const [searchTerm, setSearchTerm] = React.useState("")
  const pageSize = 9

  const { data, isLoading, isError, refetch, isFetching } = useStudentNews({
    page,
    pageSize,
  })

  const rawItems = data?.items || []
  const totalCount = data?.totalCount ?? rawItems.length
  const totalPages = data?.totalPages ?? Math.max(1, Math.ceil(totalCount / pageSize))

  const filteredItems = React.useMemo(() => {
    if (!searchTerm.trim()) return rawItems
    const q = searchTerm.toLowerCase()
    return rawItems.filter(
      (n) =>
        n.title?.toLowerCase().includes(q) ||
        n.summary?.toLowerCase().includes(q) ||
        n.content?.toLowerCase().includes(q)
    )
  }, [rawItems, searchTerm])

  const formatDate = (iso?: string) => {
    if (!iso) return "Recent"
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    } catch {
      return "Recent"
    }
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
              <Newspaper className="size-5" />
            </span>
            <h1 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              News & Announcements
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200/60">
              {totalCount} Articles
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            Official academic updates, examination notices, and platform highlights
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative min-w-[240px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search news..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-brand-orange/40"
            />
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="p-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white transition-all shadow-2xs cursor-pointer"
            title="Refresh news"
          >
            <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="p-16 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3">
          <Loader2 className="size-8 animate-spin text-brand-orange" />
          <p className="text-xs font-semibold text-zinc-500">
            Loading latest news...
          </p>
        </div>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <div className="p-10 text-center bg-white rounded-3xl border border-rose-200 shadow-2xs flex flex-col items-center gap-3">
          <AlertCircle className="size-10 text-rose-500" />
          <h3 className="text-base font-bold text-zinc-900">Failed to load news</h3>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* News Grid */}
      {!isLoading && !isError && filteredItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item: StudentNewsItem) => (
            <div
              key={item.id}
              onClick={() => router.push(`/student/news/${item.id}`)}
              className="group rounded-3xl bg-white border border-zinc-200/80 hover:border-brand-orange shadow-2xs hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="relative h-44 w-full bg-gradient-to-br from-zinc-900 via-zinc-800 to-amber-950 overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center opacity-20">
                      <Newspaper className="size-16 text-amber-300" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-zinc-900">
                    <Calendar className="size-3 text-brand-orange" />
                    {formatDate(item.publishedAt || item.createdAt)}
                  </span>
                </div>

                <div className="p-5 flex flex-col gap-2">
                  <h2 className="text-base font-extrabold text-zinc-900 group-hover:text-amber-800 transition-colors line-clamp-2 leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs text-zinc-500 line-clamp-3 leading-relaxed">
                    {item.summary || item.content}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    router.push(`/student/news/${item.id}`)
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer"
                >
                  <span>Read Full Article</span>
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filteredItems.length === 0 && (
        <div className="p-12 rounded-3xl bg-white border border-zinc-200/80 text-center flex flex-col items-center gap-3 shadow-2xs">
          <div className="size-16 rounded-full bg-amber-50 text-brand-orange flex items-center justify-center">
            <Newspaper className="size-8" />
          </div>
          <h3 className="text-base font-bold text-zinc-900">No news articles found</h3>
          <p className="text-xs text-zinc-500 max-w-sm">
            {searchTerm
              ? `No articles match "${searchTerm}".`
              : "There are no published news announcements at this time."}
          </p>
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="px-4 py-2 rounded-xl bg-brand-orange text-white font-bold text-xs cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
          <p className="text-xs text-zinc-500 font-medium">
            Page <span className="font-bold text-zinc-900">{page}</span> of{" "}
            <span className="font-bold text-zinc-900">{totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="size-3.5" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

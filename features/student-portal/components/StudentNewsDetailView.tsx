"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  ChevronLeft,
  Calendar,
  Clock,
  Newspaper,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import { useStudentNewsDetail } from "../hooks/useStudentPortal"

interface StudentNewsDetailViewProps {
  newsId: string
}

export function StudentNewsDetailView({ newsId }: StudentNewsDetailViewProps) {
  const router = useRouter()
  const { data: article, isLoading, isError, refetch } = useStudentNewsDetail(newsId)

  const formatDate = (iso?: string) => {
    if (!iso) return "â€”"
    try {
      return new Date(iso).toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return iso
    }
  }

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={article?.title || "News Article"}
        description="Official announcement & editorial update"
      />

      <main className="p-4 sm:p-6 lg:p-8 max-w-4xl w-full mx-auto flex flex-col gap-6 pb-16">
        <div>
          <button
            type="button"
            onClick={() => router.push("/student/news")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <ChevronLeft className="size-4" />
            <span>Back to News</span>
          </button>
        </div>

        {isLoading ? (
          <div className="p-16 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3">
            <Loader2 className="size-8 animate-spin text-brand-orange" />
            <p className="text-xs font-semibold text-zinc-500">Loading article...</p>
          </div>
        ) : isError || !article ? (
          <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3">
            <AlertCircle className="size-10 text-rose-500" />
            <h3 className="text-base font-bold text-zinc-900">
              Could not load article
            </h3>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <article className="rounded-3xl bg-white border border-zinc-200/80 shadow-2xs overflow-hidden flex flex-col">
            {/* Hero Image */}
            {article.imageUrl ? (
              <div className="relative h-64 md:h-80 w-full bg-[#243B53] overflow-hidden">
                <Image
                  src={article.imageUrl}
                  alt={article.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 896px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="h-40 w-full bg-gradient-to-br from-[#243B53] to-[#1E3A54] flex items-center justify-center">
                <Newspaper className="size-14 text-brand-orange opacity-60" />
              </div>
            )}

            <div className="p-6 md:p-8 flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-900 font-bold border border-amber-200/60">
                  <Calendar className="size-3.5 text-brand-orange" />
                  Published: {formatDate(article.publishedAt || article.createdAt)}
                </span>
                {article.updatedAt && (
                  <span className="inline-flex items-center gap-1.5 text-[11px]">
                    <Clock className="size-3.5 text-zinc-400" />
                    Updated: {formatDate(article.updatedAt)}
                  </span>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 leading-tight">
                {article.title}
              </h1>

              {article.summary && (
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 text-sm font-medium text-amber-950 leading-relaxed">
                  {article.summary}
                </div>
              )}

              <div className="pt-2 border-t border-zinc-100 text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
                {article.content || article.summary}
              </div>
            </div>
          </article>
        )}
      </main>
    </div>
  )
}

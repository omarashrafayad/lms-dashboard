"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  Globe,
  EyeOff,
  Loader2,
  FileText,
} from "lucide-react"
import { toast } from "sonner"
import { PermissionGate } from "@/components/shared/PermissionGate"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_DANGER_BTN,
} from "@/components/shared/AdminModal"
import { Button } from "@/components/ui/button"
import {
  useNewsDetail,
  useUpdateNews,
  useDeleteNews,
} from "../hooks/useNews"
import { NewsCoverImage } from "../components/NewsCoverImage"
import { NewsFormModal } from "../components/NewsFormModal"
import { cn } from "@/lib/utils"

export interface NewsDetailPageProps {
  newsId: string
}

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "—"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return "—"
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function NewsDetailPage({ newsId }: NewsDetailPageProps) {
  const router = useRouter()
  const { data: news, isLoading, isError } = useNewsDetail(newsId)
  const updateMutation = useUpdateNews()
  const deleteMutation = useDeleteNews()

  const [isEditOpen, setIsEditOpen] = React.useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)

  const handleUpdate = async (formData: FormData) => {
    try {
      await updateMutation.mutateAsync({ newsId, data: formData })
      toast.success("News article updated successfully")
      setIsEditOpen(false)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleTogglePublish = async () => {
    if (!news) return
    try {
      await updateMutation.mutateAsync({
        newsId: news.id,
        data: {
          title: news.title,
          summary: news.summary || "",
          content: news.content || "",
          imageUrl: news.imageUrl || undefined,
          isPublished: !news.isPublished,
        },
      })
      toast.success(
        !news.isPublished
          ? "Article published successfully"
          : "Article moved to drafts"
      )
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(newsId)
      toast.success("News article deleted successfully")
      router.push("/news")
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) {
    return (
      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <LoadingSpinner title="Loading news article..." />
      </main>
    )
  }

  if (isError || !news) {
    return (
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <GlobalError />
      </main>
    )
  }

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1200px] w-full mx-auto pb-16">
      {/* Back Link */}
      <div>
        <Link
          href="/news"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to All News</span>
        </Link>
      </div>

      {/* Navy + Orange Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20">
        <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/22 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 size-60 rounded-full bg-[#F59E0B]/14 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex flex-col gap-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                  news.isPublished
                    ? "bg-emerald-400/15 text-emerald-200 border-emerald-400/30"
                    : "bg-[#F59E0B]/20 text-[#FFD27D] border-[#FFB543]/35"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    news.isPublished ? "bg-emerald-400" : "bg-[#FFB543]"
                  )}
                />
                {news.isPublished ? "Published" : "Draft"}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              {news.title}
            </h1>

            {news.summary && (
              <p className="text-sm text-slate-200/90 leading-relaxed">
                {news.summary}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200/80 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-[#FFB543]" />
                Created: {formatDateTime(news.createdAt)}
              </span>
              {news.publishedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="size-3.5 text-[#FFB543]" />
                  Published: {formatDateTime(news.publishedAt)}
                </span>
              )}
              {news.updatedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-[#FFB543]" />
                  Updated: {formatDateTime(news.updatedAt)}
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <PermissionGate permission="content.news.update">
              <button
                type="button"
                onClick={handleTogglePublish}
                disabled={updateMutation.isPending}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-all cursor-pointer disabled:opacity-60"
              >
                {updateMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : news.isPublished ? (
                  <EyeOff className="size-3.5 text-[#FFB543]" />
                ) : (
                  <Globe className="size-3.5 text-emerald-300" />
                )}
                <span>{news.isPublished ? "Move to Draft" : "Publish"}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditOpen(true)}
                className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>Edit</span>
              </button>
            </PermissionGate>

            <PermissionGate permission="content.news.delete">
              <button
                type="button"
                onClick={() => setIsDeleteOpen(true)}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white/10 hover:bg-rose-500/20 border border-white/20 hover:border-rose-300/40 text-rose-200 text-xs font-semibold transition-all cursor-pointer"
              >
                <Trash2 className="size-3.5" />
                <span>Delete</span>
              </button>
            </PermissionGate>
          </div>
        </div>
      </section>

      {/* Cover Image + Body Card */}
      <article className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs overflow-hidden">
        <div className="w-full h-64 md:h-80 overflow-hidden bg-[#243B53]/5 border-b border-zinc-100">
          <NewsCoverImage
            newsId={news.id}
            imageUrl={news.imageUrl}
            alt={news.title}
            className="size-full"
            iconClassName="size-12 text-[#243B53]/40"
          />
        </div>

        <div className="p-6 md:p-8 flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
            <FileText className="size-4 text-[#F59E0B]" />
            <h2 className="text-sm font-bold text-[#243B53]">Article Content</h2>
          </div>

          <div className="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
            {news.content || "No content provided."}
          </div>
        </div>
      </article>

      {/* Edit Modal */}
      <NewsFormModal
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        news={news}
        onSubmit={handleUpdate}
        isSubmitting={updateMutation.isPending}
      />

      {/* Delete Confirmation Modal */}
      <AdminModal
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        disableClose={deleteMutation.isPending}
        maxWidth="max-w-md"
        icon={<Trash2 className="size-5" />}
        title="Delete News Article"
        subtitle="Confirm permanent removal of this article."
      >
        <div className="flex flex-col gap-5">
          <p className="text-xs text-zinc-600 leading-relaxed">
            Are you sure you want to permanently delete{" "}
            <strong className="text-[#243B53]">&ldquo;{news.title}&rdquo;</strong>
            ? This action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              disabled={deleteMutation.isPending}
              className={ADMIN_MODAL_CANCEL_BTN}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className={ADMIN_MODAL_DANGER_BTN}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Article"}
            </Button>
          </div>
        </div>
      </AdminModal>
    </main>
  )
}

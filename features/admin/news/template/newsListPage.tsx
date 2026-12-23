"use client"

import * as React from "react"
import { Plus, Newspaper, Sparkles, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/PageHeader"
import { PermissionGate } from "@/components/shared/PermissionGate"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_DANGER_BTN,
} from "@/components/shared/AdminModal"
import { Button } from "@/components/ui/button"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import { useDebounce } from "@/hooks/useDebounce"
import {
  useNewsList,
  useLatestNews,
  useCreateNews,
  useUpdateNews,
  useDeleteNews,
} from "../hooks/useNews"
import { NewsFilterState, NewsItem } from "../types/news.types"
import { NewsStats } from "../components/NewsStats"
import { NewsFilters } from "../components/NewsFilters"
import { NewsLatestStrip } from "../components/NewsLatestStrip"
import { NewsTable } from "../components/NewsTable"
import { NewsFormModal } from "../components/NewsFormModal"

const INITIAL_FILTERS: NewsFilterState = {
  search: "",
  status: "all",
}

export default function NewsListPage() {
  const [filters, setFilters] = React.useState<NewsFilterState>(INITIAL_FILTERS)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(20)
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingNews, setEditingNews] = React.useState<NewsItem | null>(null)
  const [deletingTarget, setDeletingTarget] = React.useState<NewsItem | null>(null)
  const [togglingId, setTogglingId] = React.useState<string | null>(null)

  const debouncedSearch = useDebounce(filters.search, 350)

  const publishedParam =
    filters.status === "published"
      ? true
      : filters.status === "draft"
      ? false
      : undefined

  const {
    data: newsResponse,
    isLoading,
    isError,
  } = useNewsList({
    page,
    pageSize,
    published: publishedParam,
    search: debouncedSearch,
  })

  const { data: latestItems = [], isLoading: isLatestLoading } = useLatestNews(4)

  const createMutation = useCreateNews()
  const updateMutation = useUpdateNews()
  const deleteMutation = useDeleteNews()

  const handleFilterChange = (updated: Partial<NewsFilterState>) => {
    setFilters((prev) => ({ ...prev, ...updated }))
    setPage(1)
  }

  const handleReset = () => {
    setFilters(INITIAL_FILTERS)
    setPage(1)
  }

  const handleOpenCreate = () => {
    setEditingNews(null)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (item: NewsItem) => {
    setEditingNews(item)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (formData: FormData) => {
    try {
      if (editingNews) {
        await updateMutation.mutateAsync({
          newsId: editingNews.id,
          data: formData,
        })
        toast.success("News article updated successfully")
      } else {
        await createMutation.mutateAsync(formData)
        toast.success("News article created successfully")
      }
      setIsFormOpen(false)
      setEditingNews(null)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleTogglePublish = async (item: NewsItem) => {
    setTogglingId(item.id)
    try {
      await updateMutation.mutateAsync({
        newsId: item.id,
        data: {
          title: item.title,
          summary: item.summary || "",
          content: item.content || "",
          imageUrl: item.imageUrl || undefined,
          isPublished: !item.isPublished,
        },
      })
      toast.success(
        !item.isPublished
          ? "Article published successfully"
          : "Article moved to drafts"
      )
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    } finally {
      setTogglingId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingTarget) return
    try {
      await deleteMutation.mutateAsync(deletingTarget.id)
      toast.success("News article deleted successfully")
      setDeletingTarget(null)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const items = newsResponse?.items || []
  const totalCount = newsResponse?.totalCount ?? 0
  const totalPages = newsResponse?.totalPages ?? 1
  const publishedCount = items.filter((n) => n.isPublished).length
  const draftCount = items.filter((n) => !n.isPublished).length

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="News & Announcements"
        description="Create, publish, and manage platform news articles and announcements."
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1400px] w-full mx-auto pb-16">
        {/* Navy + Orange Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-8 shadow-md border border-[#243B53]/20">
          <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/22 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 size-60 rounded-full bg-[#F59E0B]/14 blur-3xl" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="size-13 rounded-2xl bg-[#F59E0B]/20 border border-[#FFB543]/35 text-[#FFB543] flex items-center justify-center shrink-0">
                <Newspaper className="size-6" />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFD27D]">
                  <Sparkles className="size-3.5 text-[#FFB543]" />
                  Content Publishing Center
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  News & Announcements
                </h1>
                <p className="text-xs text-slate-200/85 max-w-xl">
                  Publish school updates, exam schedules, and featured highlights with cover imagery across student and parent portals.
                </p>
              </div>
            </div>

            <PermissionGate permission="content.news.create">
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-[#1E3348] font-bold text-xs shadow-sm transition-all cursor-pointer shrink-0"
              >
                <Plus className="size-4 stroke-[2.5]" />
                <span>Add News Article</span>
              </button>
            </PermissionGate>
          </div>
        </section>

        {/* KPI Cards */}
        <NewsStats
          totalCount={totalCount}
          publishedCount={publishedCount}
          draftCount={draftCount}
        />

        {/* Latest Published News Strip (GET /content/news/latest) */}
        <NewsLatestStrip items={latestItems} isLoading={isLatestLoading} />

        {/* Filters */}
        <NewsFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
        />

        {/* Paginated News Table (GET /content/news) */}
        {isLoading ? (
          <div className="py-16 flex items-center justify-center">
            <LoadingSpinner title="Loading news articles..." />
          </div>
        ) : isError ? (
          <GlobalError />
        ) : (
          <NewsTable
            data={items}
            pageSize={pageSize}
            serverPagination={{
              currentPage: page,
              totalPages,
              totalItems: totalCount,
              onPageChange: (newPage) => setPage(newPage),
              pageSizeOptions: [10, 20, 50],
              onPageSizeChange: (newSize) => {
                setPageSize(newSize)
                setPage(1)
              },
            }}
            onEdit={handleOpenEdit}
            onDelete={(item) => setDeletingTarget(item)}
            onTogglePublish={handleTogglePublish}
            togglingId={togglingId}
            deletingId={
              deleteMutation.isPending ? deletingTarget?.id ?? null : null
            }
          />
        )}
      </main>

      {/* Create / Edit Modal */}
      <NewsFormModal
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open)
          if (!open) setEditingNews(null)
        }}
        news={editingNews}
        onSubmit={handleFormSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      {/* Delete Confirmation Modal */}
      <AdminModal
        open={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        disableClose={deleteMutation.isPending}
        maxWidth="max-w-md"
        icon={<Trash2 className="size-5" />}
        title="Delete News Article"
        subtitle="Confirm permanent removal of this article."
      >
        <div className="flex flex-col gap-5">
          <p className="text-xs text-zinc-600 leading-relaxed">
            Are you sure you want to permanently delete{" "}
            <strong className="text-[#243B53]">
              &ldquo;{deletingTarget?.title}&rdquo;
            </strong>
            ? This action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingTarget(null)}
              disabled={deleteMutation.isPending}
              className={ADMIN_MODAL_CANCEL_BTN}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
              className={ADMIN_MODAL_DANGER_BTN}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Article"}
            </Button>
          </div>
        </div>
      </AdminModal>
    </div>
  )
}

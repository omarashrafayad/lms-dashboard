"use client"

import * as React from "react"
import { Plus, Scale, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/PageHeader"
import { useConfirm } from "@/components/shared/ConfirmDialog"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import { useDebounce } from "@/hooks/useDebounce"
import {
  usePrivacyPoliciesList,
  useLatestPrivacyPolicy,
  useCreatePrivacyPolicy,
  useUpdatePrivacyPolicy,
  useDeletePrivacyPolicy,
} from "../hooks/usePrivacyPolicies"
import {
  PrivacyPolicyFilterState,
  PrivacyPolicyItem,
  SavePrivacyPolicyPayload,
} from "../types/privacyPolicy.types"
import { PrivacyPolicyStats } from "../components/PrivacyPolicyStats"
import { LatestPrivacyPolicyCard } from "../components/LatestPrivacyPolicyCard"
import { PrivacyPolicyFilters } from "../components/PrivacyPolicyFilters"
import { PrivacyPolicyTable } from "../components/PrivacyPolicyTable"
import { PrivacyPolicyFormModal } from "../components/PrivacyPolicyFormModal"

const INITIAL_FILTERS: PrivacyPolicyFilterState = {
  search: "",
  status: "all",
}

export default function PrivacyPolicyListPage() {
  const { confirm } = useConfirm()
  const [filters, setFilters] =
    React.useState<PrivacyPolicyFilterState>(INITIAL_FILTERS)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(20)
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingPolicy, setEditingPolicy] =
    React.useState<PrivacyPolicyItem | null>(null)
  const [togglingId, setTogglingId] = React.useState<string | null>(null)
  const [deletingId, setDeletingId] = React.useState<string | null>(null)

  const debouncedSearch = useDebounce(filters.search, 350)

  const publishedParam =
    filters.status === "published"
      ? true
      : filters.status === "draft"
        ? false
        : undefined

  const {
    data: policiesResponse,
    isLoading,
    isError,
  } = usePrivacyPoliciesList({
    page,
    pageSize,
    published: publishedParam,
    search: debouncedSearch || undefined,
  })

  const { data: latestPolicy, isLoading: isLatestLoading } =
    useLatestPrivacyPolicy()

  const createMutation = useCreatePrivacyPolicy()
  const updateMutation = useUpdatePrivacyPolicy()
  const deleteMutation = useDeletePrivacyPolicy()

  const handleFilterChange = (updated: Partial<PrivacyPolicyFilterState>) => {
    setFilters((prev) => ({ ...prev, ...updated }))
    setPage(1)
  }

  const handleReset = () => {
    setFilters(INITIAL_FILTERS)
    setPage(1)
  }

  const handleOpenCreate = () => {
    setEditingPolicy(null)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (item: PrivacyPolicyItem) => {
    setEditingPolicy(item)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (payload: SavePrivacyPolicyPayload) => {
    try {
      if (editingPolicy) {
        await updateMutation.mutateAsync({
          privacyPolicyId: editingPolicy.id,
          data: payload,
        })
        toast.success("Privacy policy updated successfully")
      } else {
        await createMutation.mutateAsync(payload)
        toast.success("Privacy policy created successfully")
      }
      setIsFormOpen(false)
      setEditingPolicy(null)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleTogglePublish = async (item: PrivacyPolicyItem) => {
    setTogglingId(item.id)
    try {
      await updateMutation.mutateAsync({
        privacyPolicyId: item.id,
        data: {
          title: item.title || "Untitled Privacy Policy",
          content: item.content || "",
          summary: item.summary || null,
          version: item.version || null,
          order: item.order ?? 0,
          effectiveDate: item.effectiveDate || null,
          isPublished: !item.isPublished,
        },
      })
      toast.success(
        !item.isPublished
          ? "Privacy policy published successfully"
          : "Privacy policy moved to drafts"
      )
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async (item: PrivacyPolicyItem) => {
    const confirmed = await confirm({
      title: "Delete Privacy Policy",
      subtitle: "Confirm permanent removal of this policy document.",
      message: `Are you sure you want to permanently delete "${
        item.title || "Untitled Privacy Policy"
      }"${item.version ? ` (${item.version})` : ""}? This action cannot be undone.`,
      confirmText: "Delete Policy",
      variant: "danger",
    })

    if (!confirmed) return

    setDeletingId(item.id)
    try {
      await deleteMutation.mutateAsync(item.id)
      toast.success("Privacy policy deleted successfully")
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  const items = policiesResponse?.items || []
  const totalCount = policiesResponse?.totalCount ?? 0
  const totalPages = policiesResponse?.totalPages ?? 1
  const publishedCount = items.filter((p) => p.isPublished).length
  const draftCount = items.filter((p) => !p.isPublished).length

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Privacy Policies"
        description="Create, version, publish, and manage platform privacy policy documents."
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1400px] w-full mx-auto pb-16">
        {/* Navy + Orange Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-5 sm:p-7 md:p-8 shadow-md border border-[#243B53]/20">
          <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#FFB543]/22 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 size-60 rounded-full bg-[#F59E0B]/14 blur-3xl" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="size-12 sm:size-13 rounded-2xl bg-[#F59E0B]/20 border border-[#FFB543]/35 text-[#FFB543] flex items-center justify-center shrink-0">
                <Scale className="size-6" />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFD27D]">
                  <Sparkles className="size-3.5 text-[#FFB543]" />
                  Legal &amp; Compliance Center
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  Privacy Policies
                </h2>
                <p className="text-xs text-slate-200/85 max-w-xl leading-relaxed">
                  Maintain versioned privacy policies with effective dates,
                  summaries, and instant publishing across web and mobile apps.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-bold text-xs shadow-sm transition-all cursor-pointer shrink-0 active:scale-[0.98]"
            >
              <Plus className="size-4 stroke-[2.5]" />
              <span>Add Privacy Policy</span>
            </button>
          </div>
        </section>

        {/* KPI Cards */}
        <PrivacyPolicyStats
          totalCount={totalCount}
          publishedCount={publishedCount}
          draftCount={draftCount}
          latestVersion={latestPolicy?.version}
        />

        {/* Latest Active Privacy Policy Banner (GET /content/privacy-policies/latest) */}
        <LatestPrivacyPolicyCard
          policy={latestPolicy}
          isLoading={isLatestLoading}
          onEdit={handleOpenEdit}
        />

        {/* Filters */}
        <PrivacyPolicyFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
        />

        {/* Paginated Table (GET /content/privacy-policies) */}
        {isLoading ? (
          <div className="py-16 flex items-center justify-center">
            <LoadingSpinner title="Loading privacy policies..." />
          </div>
        ) : isError ? (
          <GlobalError />
        ) : (
          <PrivacyPolicyTable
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
            onDelete={handleDelete}
            onTogglePublish={handleTogglePublish}
            togglingId={togglingId}
            deletingId={deletingId}
          />
        )}
      </main>

      {/* Create / Edit Modal */}
      <PrivacyPolicyFormModal
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open)
          if (!open) setEditingPolicy(null)
        }}
        policy={editingPolicy}
        onSubmit={handleFormSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  )
}

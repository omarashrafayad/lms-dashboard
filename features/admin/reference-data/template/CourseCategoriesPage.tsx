"use client"

import * as React from "react"
import { Loader2, FolderKanban, Plus, Pencil, Trash2, Search } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/PageHeader"
import { ReferenceDataTabs } from "../components/ReferenceDataTabs"
import { ReferenceDataMetrics } from "../components/ReferenceDataMetrics"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { UniInput } from "@/components/shared/UniInput"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  useCourseCategories,
  useCreateCourseCategory,
  useUpdateCourseCategory,
  useDeleteCourseCategory,
  useAcademicStages,
  useEducationSystems,
  useGrades,
  useGenders,
  useTerms,
  useTeachingLevels,
} from "../hooks/useReferenceData"
import { CourseCategoryItem } from "../types/referenceData.types"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import { confirmDialog } from "@/components/shared/ConfirmDialog"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import { cn } from "@/lib/utils"

export default function CourseCategoriesPage() {
  const { data: categories = [], isLoading } = useCourseCategories(true)
  const { data: stages = [] } = useAcademicStages()
  const { data: systems = [] } = useEducationSystems()
  const { data: grades = [] } = useGrades()
  const { data: genders = [] } = useGenders()
  const { data: terms = [] } = useTerms()
  const { data: teachingLevels = [] } = useTeachingLevels()

  const createMutation = useCreateCourseCategory()
  const updateMutation = useUpdateCourseCategory()
  const deleteMutation = useDeleteCourseCategory()

  const [search, setSearch] = React.useState("")
  const [modalOpen, setModalOpen] = React.useState(false)
  const [editingItem, setEditingItem] = React.useState<CourseCategoryItem | null>(null)
  const [deletingId, setDeletingId] = React.useState<string | null>(null)

  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [order, setOrder] = React.useState<number>(1)
  const [isActive, setIsActive] = React.useState(true)

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = q
      ? categories.filter(
          (c) =>
            c.name?.toLowerCase().includes(q) ||
            c.description?.toLowerCase().includes(q)
        )
      : categories
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  }, [categories, search])

  const activeCount = categories.filter((c) => c.isActive !== false).length
  const inactiveCount = categories.filter((c) => c.isActive === false).length

  const openAdd = () => {
    setEditingItem(null)
    setName("")
    setDescription("")
    setOrder(categories.length + 1)
    setIsActive(true)
    setModalOpen(true)
  }

  const openEdit = (item: CourseCategoryItem) => {
    setEditingItem(item)
    setName(item.name || "")
    setDescription(item.description || "")
    setOrder(item.order ?? 0)
    setIsActive(item.isActive ?? true)
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error("Category name is required")
      return
    }
    const payload = {
      name: name.trim(),
      description: description.trim(),
      order: Number(order) || 0,
      isActive,
    }

    try {
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem.id, data: payload })
        toast.success(`Category "${payload.name}" updated successfully`)
      } else {
        await createMutation.mutateAsync(payload)
        toast.success(`Category "${payload.name}" created successfully`)
      }
      setModalOpen(false)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleDelete = async (item: CourseCategoryItem) => {
    const confirmed = await confirmDialog({
      title: "Delete Course Category",
      message: `Are you sure you want to delete course category "${item.name}"? This action cannot be undone.`,
      confirmText: "Delete Category",
      variant: "danger",
    })
    if (!confirmed) return
    try {
      setDeletingId(item.id)
      await deleteMutation.mutateAsync(item.id)
      toast.success("Course category deleted successfully")
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title="Course Categories"
        description="Manage course categories and tracks available when creating or filtering courses."
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1300px] w-full mx-auto pb-20">
        <ReferenceDataTabs
          counts={{
            academicStages: stages.length,
            educationSystems: systems.length,
            grades: grades.length,
            genders: genders.length,
            terms: terms.length,
            teachingLevels: teachingLevels.length,
            courseCategories: categories.length,
          }}
        />

        <ReferenceDataMetrics
          total={categories.length}
          active={activeCount}
          inactive={inactiveCount}
          itemLabel="Course Categories"
        />

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full h-10 pl-9 pr-3 text-xs bg-white border border-zinc-200/90 rounded-xl text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/15"
            />
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="size-4 stroke-[2.5]" />
            <span>Add Category</span>
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs overflow-hidden">
          {isLoading ? (
            <div className="py-16">
              <LoadingSpinner title="Loading course categories..." />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center gap-2 text-zinc-400">
              <FolderKanban className="size-7 text-[#243B53]/50" />
              <p className="text-xs font-semibold text-[#243B53]">
                No course categories found
              </p>
              <p className="text-[11px] text-zinc-400">
                Create your first course category to use in Add/Edit Course.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                    <th className="py-3.5 px-5">Order</th>
                    <th className="py-3.5 px-5">Category Name</th>
                    <th className="py-3.5 px-5">Description</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-zinc-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono font-bold text-[#243B53]">
                        #{item.order ?? 0}
                      </td>
                      <td className="py-3.5 px-5 font-bold text-[#243B53]">
                        {item.name}
                      </td>
                      <td className="py-3.5 px-5 text-zinc-500 max-w-md truncate">
                        {item.description || "—"}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
                            item.isActive !== false
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
                              : "bg-zinc-100 text-zinc-500 border-zinc-200"
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              item.isActive !== false
                                ? "bg-emerald-500"
                                : "bg-zinc-400"
                            )}
                          />
                          {item.isActive !== false ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="size-8 rounded-lg border border-zinc-200 bg-white hover:bg-amber-50 hover:border-amber-300 text-zinc-600 hover:text-[#D97706] flex items-center justify-center cursor-pointer"
                            title="Edit Category"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            disabled={deletingId === item.id}
                            className="size-8 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-600 flex items-center justify-center cursor-pointer disabled:opacity-50"
                            title="Delete Category"
                          >
                            {deletingId === item.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="size-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        disableClose={createMutation.isPending || updateMutation.isPending}
        maxWidth="max-w-lg"
        icon={<FolderKanban className="size-5" />}
        title={editingItem ? "Edit Course Category" : "Add Course Category"}
        subtitle="Categories organize courses across the admin console and student catalog."
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
          <UniInput
            label="Category Name"
            required
            autoFocus
            value={name}
            onValueChange={setName}
            placeholder="e.g. Computer Science"
          />

          <UniInput
            label="Description"
            multiline
            rows={3}
            value={description}
            onValueChange={setDescription}
            placeholder="Optional short description..."
          />

          <UniInput
            label="Display Order"
            type="number"
            min={0}
            value={order}
            onValueChange={(v) => setOrder(Number(v) || 0)}
          />

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50/70 border border-zinc-200/80">
            <div>
              <span className="text-xs font-semibold text-[#243B53] block">
                Active Status
              </span>
              <span className="text-[11px] text-zinc-500">
                Available for selection when creating courses
              </span>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              className={ADMIN_MODAL_CANCEL_BTN}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className={ADMIN_MODAL_PRIMARY_BTN}
            >
              {createMutation.isPending || updateMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : editingItem ? (
                "Save Changes"
              ) : (
                "Create Category"
              )}
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  )
}

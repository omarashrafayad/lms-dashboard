"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/PageHeader"
import { Form } from "@/components/ui/form"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import { ApiStudent } from "@/features/admin/student/types/student.types"
import { useParent, useUpdateParent } from "../hooks/useParents"
import {
  updateParentSchema,
  UpdateParentFormData,
} from "../schema/parent.schema"
import {
  ParentBasicInfoCard,
  ParentLinkChildrenCard,
  LinkedChildItem,
} from "../components/form"

export interface ParentEditPageProps {
  parentId: string
}

export default function ParentEditPage({ parentId }: ParentEditPageProps) {
  const router = useRouter()
  const { data: parent, isLoading: isParentLoading, isError } = useParent(parentId)
  const updateParentMutation = useUpdateParent()

  const [addedChildren, setAddedChildren] = React.useState<LinkedChildItem[]>([])
  const [removedChildIds, setRemovedChildIds] = React.useState<string[]>([])

  const linkedChildren: LinkedChildItem[] = React.useMemo(() => {
    const students = parent?.linkedStudents || parent?.childIds || []
    const initial: LinkedChildItem[] = Array.isArray(students)
      ? students.map((c) => ({
          id: c.id || "",
          name: c.fullName || c.name || "Student",
          grade: c.grade || "—",
          stage: c.educationStage || "—",
          email: c.email || "",
        }))
      : []

    const remaining = initial.filter((c) => !removedChildIds.includes(c.id))
    return [...remaining, ...addedChildren]
  }, [parent, addedChildren, removedChildIds])

  const form = useForm<UpdateParentFormData>({
    resolver: zodResolver(updateParentSchema),
    mode: "onTouched",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      isActive: true,
      sendWelcomeEmail: false,
      childIds: [],
    },
  })

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { isSubmitting },
  } = form

  const watchedFirstName = useWatch({ control, name: "firstName" })
  const watchedLastName = useWatch({ control, name: "lastName" })
  const dynamicFullName = [watchedFirstName, watchedLastName].filter(Boolean).join(" ")

  React.useEffect(() => {
    if (!parent) return

    const students = parent.linkedStudents || parent.childIds || []
    const initialChildIds = Array.isArray(students)
      ? (students.map((c) => c.id).filter(Boolean) as string[])
      : []

    reset({
      firstName: parent.firstName || "",
      lastName: parent.lastName || "",
      email: parent.email || "",
      phoneNumber: parent.phoneNumber || "",
      isActive: parent.isActive ?? true,
      sendWelcomeEmail: false,
      childIds: initialChildIds,
    })
  }, [parent, reset])

  const handleAddChild = React.useCallback(
    (student: ApiStudent) => {
      setRemovedChildIds((prev) => prev.filter((id) => id !== student.id))
      setAddedChildren((prev) => {
        if (prev.some((c) => c.id === student.id)) return prev
        return [
          ...prev,
          {
            id: student.id,
            name: student.fullName || "Unnamed Student",
            grade: student.grade || "—",
            stage: student.educationStage || "—",
            email: student.email || "",
          },
        ]
      })

      const currentChildIds = getValues("childIds") ?? []
      if (!currentChildIds.includes(student.id)) {
        setValue("childIds", [...currentChildIds, student.id], {
          shouldDirty: true,
          shouldValidate: true,
        })
      }
    },
    [getValues, setValue]
  )

  const handleRemoveChild = React.useCallback(
    (id: string) => {
      setAddedChildren((prev) => prev.filter((c) => c.id !== id))
      setRemovedChildIds((prev) => (prev.includes(id) ? prev : [...prev, id]))

      const currentChildIds = getValues("childIds") ?? []
      setValue(
        "childIds",
        currentChildIds.filter((childId) => childId !== id),
        { shouldDirty: true, shouldValidate: true }
      )
    },
    [getValues, setValue]
  )

  const handleCancel = React.useCallback(() => {
    router.push(`/parent/${parentId}`)
  }, [router, parentId])

  const onSubmit = async (data: UpdateParentFormData) => {
    try {
      await updateParentMutation.mutateAsync({
        parentId,
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phoneNumber: data.phoneNumber,
          isActive: data.isActive,
          childIds: data.childIds,
        },
      })
      toast.success("Parent updated successfully")
      router.push(`/parent/${parentId}`)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const isFormLoading = isSubmitting || updateParentMutation.isPending

  if (isParentLoading) {
    return (
      <div className="flex min-h-full items-center justify-center p-12">
        <LoadingSpinner title="Loading parent details..." />
      </div>
    )
  }

  if (isError || !parent) {
    return (
      <div className="flex flex-col min-h-screen">
        <PageHeader
          title="Edit Parent"
          description="Update parent details and manage linked children accounts."
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm font-semibold text-rose-600 mb-2">
              Failed to load parent details
            </p>
            <Link
              href="/parent/parent_list"
              className="text-xs text-zinc-500 hover:text-zinc-900 underline"
            >
              Back to All Parents
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* Page Header */}
      <PageHeader
        title={`Edit Parent: ${dynamicFullName || parent.fullName || "Parent"}`}
        description="Update parent account details and manage linked student accounts."
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1000px] w-full mx-auto pb-16">
        {/* Back Link */}
        <div>
          <Link
            href={`/parent/${parentId}`}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
          >
            <ChevronLeft className="size-4 text-zinc-500" />
            <span>Back to Parent Profile</span>
          </Link>
        </div>

        {/* Form Provider & Layout matching Add Parent UI */}
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
            {/* Step 1: Basic Information + Account Status */}
            <ParentBasicInfoCard
              control={control}
              setValue={setValue}
              isEditMode={true}
            />

            {/* Step 2: Link Children with backend search */}
            <ParentLinkChildrenCard
              stepNumber={2}
              linkedChildren={linkedChildren}
              onAddChild={handleAddChild}
              onRemoveChild={handleRemoveChild}
            />

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isFormLoading}
                className="h-10 px-5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isFormLoading}
                className="h-10 px-6 rounded-xl bg-primary text-white border border-[#FDE68A] text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-2 disabled:opacity-50"
              >
                {isFormLoading && (
                  <Loader2 className="size-4 animate-spin text-amber-700" />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </Form>
      </main>
    </div>
  )
}

"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { UserCheck, Loader2, Search } from "lucide-react"
import { useBookSession } from "../../hooks/useSessions"
import { useStudents } from "@/features/admin/student/hooks/useStudents"
import { useDebounce } from "@/hooks/useDebounce"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"

const bookSessionSchema = z.object({
  studentId: z.string().min(1, "Please select a student"),
  studentName: z.string().min(1, "Student name is required"),
  educationSystem: z.string().optional(),
})

type BookSessionFormValues = z.infer<typeof bookSessionSchema>

interface BookSessionModalProps {
  isOpen: boolean
  onClose: () => void
  sessionId: string
  sessionTitle?: string
}

export function BookSessionModal({
  isOpen,
  onClose,
  sessionId,
  sessionTitle,
}: BookSessionModalProps) {
  const [search, setSearch] = React.useState("")
  const debouncedSearch = useDebounce(search, 400)
  const bookMutation = useBookSession()

  const { data: studentsData, isLoading: isLoadingStudents } = useStudents({
    search: debouncedSearch ? debouncedSearch.trim() : undefined,
    page: 1,
    pageSize: 10,
  })
  const students = Array.isArray(studentsData)
    ? studentsData
    : studentsData?.items || []

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookSessionFormValues>({
    resolver: zodResolver(bookSessionSchema),
    defaultValues: {
      studentId: "",
      studentName: "",
      educationSystem: "",
    },
  })

  const selectedStudentId = watch("studentId")

  const onSubmit = async (values: BookSessionFormValues) => {
    try {
      await bookMutation.mutateAsync({
        sessionId,
        payload: {
          studentId: values.studentId,
          studentName: values.studentName,
          educationSystem: values.educationSystem || undefined,
        },
      })
      toast.success(`Student ${values.studentName} booked successfully.`)
      reset()
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      disableClose={isSubmitting || bookMutation.isPending}
      maxWidth="max-w-lg"
      icon={<UserCheck className="size-5" />}
      title="Book Student for Session"
      subtitle={sessionTitle || `Session: ${sessionId.slice(0, 8)}`}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 text-xs"
      >
        <UniInput
          label="Search & Select Student"
          required
          value={search}
          onValueChange={setSearch}
          placeholder="Type student name or email..."
          leftIcon={<Search className="size-4" />}
          autoFocus
        />

        <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto border border-zinc-200/80 rounded-xl p-1.5 bg-zinc-50/50">
          {isLoadingStudents ? (
            <div className="py-4">
              <LoadingSpinner title="Searching students..." />
            </div>
          ) : students.length === 0 ? (
            <div className="py-5 text-center text-zinc-400 text-xs">
              No students found.
            </div>
          ) : (
            students.map((s) => {
              const isSelected = selectedStudentId === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setValue("studentId", s.id, { shouldValidate: true })
                    setValue("studentName", s.fullName || "Student")
                    setValue("educationSystem", s.educationSystem || "")
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                    isSelected
                      ? "bg-amber-50 border border-[#F59E0B] text-[#243B53] font-bold"
                      : "hover:bg-white text-zinc-700"
                  }`}
                >
                  <div>
                    <span className="block font-semibold text-[#243B53]">
                      {s.fullName}
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      {s.grade || s.educationStage || "Student"}
                    </span>
                  </div>
                  {isSelected && (
                    <span className="text-[10px] font-bold text-[#F59E0B] bg-amber-100 px-2 py-0.5 rounded-full">
                      Selected
                    </span>
                  )}
                </button>
              )
            })
          )}
        </div>

        {errors.studentId && (
          <span className="text-[11px] text-rose-500 font-medium">
            {errors.studentId.message}
          </span>
        )}

        <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting || bookMutation.isPending}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={
              isSubmitting || bookMutation.isPending || !selectedStudentId
            }
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            {isSubmitting || bookMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <UserCheck className="size-4" />
            )}
            <span>Confirm Booking</span>
          </button>
        </div>
      </form>
    </AdminModal>
  )
}

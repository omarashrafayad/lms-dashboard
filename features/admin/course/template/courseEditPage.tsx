"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { ChevronLeft, Loader2, Save, UploadCloud, X } from "lucide-react"

import { PageHeader } from "@/components/layout/PageHeader"
import LoadingSpinner from "@/components/shared/LoadingSpinner"
import GlobalError from "@/components/shared/globalerror"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  updateCourseSchema,
  UpdateCourseFormData,
} from "../schema/course.schema"
import { useCourse, useUpdateCourse } from "../hooks/useCourses"
import {
  useTeachingLevels,
  useCourseCategories,
} from "@/features/admin/reference-data/hooks/useReferenceData"
import { useTeachers } from "@/features/admin/teacher/hooks/useTeachers"

const LANGUAGE_OPTIONS = [
  { label: "English", value: "English" },
  { label: "Arabic", value: "Arabic" },
  { label: "French", value: "French" },
  { label: "German", value: "German" },
  { label: "Spanish", value: "Spanish" },
]

const STATUS_OPTIONS = [
  { label: "Draft", value: "Draft" },
  { label: "Published", value: "Published" },
  { label: "Archived", value: "Archived" },
]

export interface CourseEditPageProps {
  courseId: string
}

export default function CourseEditPage({ courseId }: CourseEditPageProps) {
  const router = useRouter()
  const { data: course, isLoading, isError } = useCourse(courseId)
  const updateCourseMutation = useUpdateCourse()
  const { data: teachingLevels = [], isLoading: isLoadingLevels } = useTeachingLevels()
  const { data: categories = [], isLoading: isLoadingCategories } = useCourseCategories(false)
  const { data: teachersResp, isLoading: isLoadingTeachers } = useTeachers({
    page: 1,
    pageSize: 100,
  })

  const teachers = teachersResp?.items || []

  const [imageFile, setImageFile] = React.useState<File | null>(null)
  const [imagePreview, setImagePreview] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const categoryOptions = React.useMemo(
    () =>
      categories
        .filter((c) => c.isActive !== false)
        .map((c) => ({ label: c.name, value: c.id })),
    [categories]
  )

  const levelOptions = React.useMemo(
    () => teachingLevels.map((lvl) => ({ label: lvl.name, value: lvl.name })),
    [teachingLevels]
  )

  const instructorOptions = React.useMemo(
    () =>
      teachers.map((t) => ({
        label: t.fullName || t.email,
        value: t.id,
      })),
    [teachers]
  )

  const form = useForm<UpdateCourseFormData>({
    resolver: zodResolver(updateCourseSchema) as any,
    mode: "onTouched",
    defaultValues: {
      name: "",
      categoryId: "",
      category: "",
      difficultyLevel: "Beginner",
      leadInstructorId: "",
      leadInstructor: "",
      instructionLanguage: "English",
      targetAudience: "",
      prerequisites: "",
      estimatedDurationHours: 10,
      coverImageUrl: "",
      order: 1,
      status: "Draft",
      description: "",
    },
  })

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { isSubmitting },
  } = form

  const selectedInstructorId = useWatch({ control, name: "leadInstructorId" })

  React.useEffect(() => {
    if (!selectedInstructorId) return
    const matched = teachers.find((t) => t.id === selectedInstructorId)
    if (matched?.fullName) {
      setValue("leadInstructor", matched.fullName, { shouldValidate: true })
    }
  }, [selectedInstructorId, teachers, setValue])

  React.useEffect(() => {
    if (!course) return

    const matchedCategoryId =
      course.categoryId ||
      categories.find(
        (c) =>
          c.name.trim().toLowerCase() ===
          (course.category || "").trim().toLowerCase()
      )?.id ||
      ""

    reset({
      name: course.name || course.title || "",
      categoryId: matchedCategoryId,
      category: course.category || "",
      difficultyLevel: course.difficultyLevel || course.level || "Beginner",
      leadInstructorId: course.leadInstructorId || "",
      leadInstructor: course.leadInstructor || course.instructor || "",
      instructionLanguage: course.instructionLanguage || "English",
      targetAudience: course.targetAudience || "",
      prerequisites: course.prerequisites || "",
      estimatedDurationHours:
        course.estimatedDurationHours !== undefined
          ? course.estimatedDurationHours
          : 10,
      coverImageUrl: course.coverImageUrl || "",
      order: course.order !== undefined ? course.order : 1,
      status: course.status || "Draft",
      description: course.description || "",
    })

    if (course.coverImageUrl) {
      setImagePreview(course.coverImageUrl)
    }
  }, [course, reset])

  // Match categoryId once categories load if course only had category name
  React.useEffect(() => {
    if (!course || categories.length === 0) return
    if (getValues("categoryId")) return
    const matched =
      course.categoryId ||
      categories.find(
        (c) =>
          c.name.trim().toLowerCase() ===
          (course.category || "").trim().toLowerCase()
      )?.id
    if (matched) {
      setValue("categoryId", matched, { shouldDirty: false })
    }
  }, [course, categories, getValues, setValue])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview(null)
    setValue("coverImageUrl", "")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const onSubmit = async (data: UpdateCourseFormData) => {
    try {
      const matchedCat = categories.find((c) => c.id === data.categoryId)
      const categoryName =
        matchedCat?.name || data.category || course?.category || ""

      await updateCourseMutation.mutateAsync({
        courseId,
        data: {
          courseId,
          name: data.name?.trim() || course?.name || course?.title || "",
          description: data.description?.trim() || course?.description || "",
          categoryId: data.categoryId || course?.categoryId || undefined,
          category: categoryName,
          difficultyLevel:
            data.difficultyLevel ||
            course?.difficultyLevel ||
            course?.level ||
            "Beginner",
          leadInstructorId:
            data.leadInstructorId || course?.leadInstructorId || undefined,
          leadInstructor:
            data.leadInstructor?.trim() ||
            course?.leadInstructor ||
            course?.instructor ||
            "",
          instructionLanguage:
            data.instructionLanguage || course?.instructionLanguage || "English",
          targetAudience:
            data.targetAudience?.trim() || course?.targetAudience || "",
          prerequisites:
            data.prerequisites?.trim() || course?.prerequisites || "",
          estimatedDurationHours:
            data.estimatedDurationHours !== undefined
              ? Number(data.estimatedDurationHours)
              : course?.estimatedDurationHours || 0,
          coverImageUrl: data.coverImageUrl?.trim() ?? course?.coverImageUrl ?? "",
          order:
            data.order !== undefined ? Number(data.order) : course?.order || 0,
          status: data.status || course?.status || "Draft",
          image: imageFile,
        },
      })

      toast.success("Course updated successfully")
      router.push(`/courses/${courseId}`)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err))
    }
  }

  const isFormLoading = isSubmitting || updateCourseMutation.isPending

  if (isLoading) {
    return (
      <div className="flex min-h-full items-center justify-center p-12">
        <LoadingSpinner title="Loading course details..." />
      </div>
    )
  }

  if (isError || !course) {
    return (
      <div className="flex min-h-full items-center justify-center p-12">
        <GlobalError />
      </div>
    )
  }

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Edit Course"
        description="Update academic course information, category, instructor, and cover image."
      />

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 pb-16">
        <div className="mx-auto flex max-w-[880px] flex-col gap-6">
          <div>
            <Link
              href={`/courses/${courseId}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#243B53]/75 hover:text-[#243B53] transition-colors"
            >
              <ChevronLeft className="size-4" />
              <span>Back to Course Details</span>
            </Link>
          </div>

          <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 md:p-8 shadow-2xs space-y-5">
                <div className="pb-3 border-b border-zinc-100">
                  <h2 className="text-base font-bold text-[#243B53]">
                    Course Information
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1">
                    Modify course details, track category, status, and cover media.
                  </p>
                </div>

                {/* Course Name */}
                <UniInput
                  control={control}
                  name="name"
                  label="Course Name"
                  placeholder="e.g. Modern Web Development Fundamentals"
                  inputClassName="h-10 text-xs rounded-xl"
                  labelClassName="text-xs font-semibold text-[#243B53]"
                />

                {/* Category (Dynamic CategoryId) & Difficulty Level */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <UniSelect
                    control={control}
                    name="categoryId"
                    label="Category / Track"
                    placeholder={
                      isLoadingCategories
                        ? "Loading categories..."
                        : "Select category"
                    }
                    options={categoryOptions}
                    isLoading={isLoadingCategories}
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />

                  <UniSelect
                    control={control}
                    name="difficultyLevel"
                    label="Difficulty Level"
                    placeholder={
                      isLoadingLevels ? "Loading levels..." : "Select level"
                    }
                    options={levelOptions}
                    isLoading={isLoadingLevels}
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />
                </div>

                {/* Lead Instructor Select & Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <UniSelect
                    control={control}
                    name="leadInstructorId"
                    label="Select Instructor (Optional)"
                    placeholder={
                      isLoadingTeachers
                        ? "Loading instructors..."
                        : "Choose registered teacher"
                    }
                    options={instructorOptions}
                    isLoading={isLoadingTeachers}
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />

                  <UniInput
                    control={control}
                    name="leadInstructor"
                    label="Lead Instructor Name"
                    placeholder="e.g. Dr. Sarah Jenkins"
                    inputClassName="h-10 text-xs rounded-xl"
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />
                </div>

                {/* Language, Duration & Order */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <UniSelect
                    control={control}
                    name="instructionLanguage"
                    label="Instruction Language"
                    placeholder="Select language"
                    options={LANGUAGE_OPTIONS}
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />

                  <UniInput
                    control={control}
                    name="estimatedDurationHours"
                    label="Estimated Duration (Hours)"
                    type="number"
                    min={0}
                    placeholder="e.g. 12"
                    inputClassName="h-10 text-xs rounded-xl"
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />

                  <UniInput
                    control={control}
                    name="order"
                    label="Sort Order"
                    type="number"
                    min={0}
                    placeholder="e.g. 1"
                    inputClassName="h-10 text-xs rounded-xl"
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />
                </div>

                {/* Target Audience, Prerequisites & Status */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <UniInput
                    control={control}
                    name="targetAudience"
                    label="Target Audience"
                    placeholder="e.g. High schoolers"
                    inputClassName="h-10 text-xs rounded-xl"
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />

                  <UniInput
                    control={control}
                    name="prerequisites"
                    label="Prerequisites"
                    placeholder="e.g. Basic math"
                    inputClassName="h-10 text-xs rounded-xl"
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />

                  <UniSelect
                    control={control}
                    name="status"
                    label="Course Status"
                    placeholder="Select status"
                    options={STATUS_OPTIONS}
                    labelClassName="text-xs font-semibold text-[#243B53]"
                  />
                </div>

                {/* Cover Image File Upload + URL */}
                <div className="space-y-3 pt-1">
                  <label className="text-xs font-semibold text-[#243B53] block">
                    Course Cover Image
                  </label>

                  {imagePreview ? (
                    <div className="relative w-full h-48 rounded-xl border border-zinc-200 overflow-hidden bg-[#243B53]/5 group">
                      <Image
                        src={imagePreview}
                        alt="Course cover preview"
                        fill
                        sizes="(max-width: 768px) 100vw, 768px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-[#1E3A54]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-amber-50 text-xs font-semibold text-[#243B53] cursor-pointer"
                        >
                          Change Image
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                          title="Remove image"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-36 rounded-xl border-2 border-dashed border-zinc-200 hover:border-[#F59E0B] bg-zinc-50/70 hover:bg-amber-50/25 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer p-4"
                    >
                      <div className="size-10 rounded-full bg-white shadow-2xs border border-zinc-200/80 flex items-center justify-center">
                        <UploadCloud className="size-5 text-[#F59E0B]" />
                      </div>
                      <div className="text-center">
                        <span className="text-xs font-semibold text-[#243B53] block">
                          Click to upload new cover image
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          JPG, PNG, or WebP (optional)
                        </span>
                      </div>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <UniInput
                    control={control}
                    name="coverImageUrl"
                    label="Or External Cover Image URL (Optional)"
                    placeholder="https://example.com/course-cover.jpg"
                    inputClassName="h-9 text-xs rounded-xl"
                    labelClassName="text-xs font-medium text-zinc-600"
                  />
                </div>

                {/* Description */}
                <FormField
                  control={control}
                  name="description"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-[#243B53]">
                        Course Description
                      </FormLabel>
                      <FormControl>
                        <textarea
                          rows={4}
                          placeholder="Describe what students will learn..."
                          className={`w-full p-3.5 text-xs rounded-xl bg-white border text-zinc-900 placeholder:text-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all resize-none shadow-none ${
                            fieldState.error
                              ? "border-destructive"
                              : "border-zinc-200"
                          }`}
                          dir="auto"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => router.push(`/courses/${courseId}`)}
                  disabled={isFormLoading}
                  className="h-10 px-5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isFormLoading}
                  className="h-10 px-6 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-xs font-bold text-[#1E3348] shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isFormLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save className="size-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </Form>
        </div>
      </main>
    </div>
  )
}

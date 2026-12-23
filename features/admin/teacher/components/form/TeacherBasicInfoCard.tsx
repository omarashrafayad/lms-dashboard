"use client"

import * as React from "react"
import Image from "next/image"
import { Camera, UploadCloud, User, X } from "lucide-react"
import { Control, FieldPath, FieldValues } from "react-hook-form"
import { UniInput } from "@/components/shared/UniInput"
import { UniSelect } from "@/components/shared/UniSelect"
import { useGenders } from "@/features/admin/reference-data/hooks/useReferenceData"
import { cn } from "@/lib/utils"

export interface TeacherBasicInfoCardProps<TFieldValues extends FieldValues = any> {
  control: Control<TFieldValues>
  isEditMode?: boolean
  isActive: boolean
  onIsActiveChange: (val: boolean) => void
  profilePictureFile?: File | null
  onProfilePictureChange?: (file: File | null) => void
  existingProfilePhotoUrl?: string | null
}

export function TeacherBasicInfoCard<TFieldValues extends FieldValues = any>({
  control,
  isEditMode = false,
  isActive,
  onIsActiveChange,
  profilePictureFile = null,
  onProfilePictureChange,
  existingProfilePhotoUrl = null,
}: TeacherBasicInfoCardProps<TFieldValues>) {
  const { data: genders = [], isLoading: isLoadingGenders } = useGenders()
  const profileInputRef = React.useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!profilePictureFile) {
      setPreviewUrl(null)
      return
    }
    const objectUrl = URL.createObjectURL(profilePictureFile)
    setPreviewUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [profilePictureFile])

  const displayedPhoto = previewUrl || existingProfilePhotoUrl

  const genderOptions = React.useMemo(() => {
    return genders.map((g) => ({
      label: g.name,
      value: g.id,
    }))
  }, [genders])

  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-2xs">
      <h2 className="text-sm font-bold text-zinc-900 mb-5">
        Basic Information
      </h2>

      {onProfilePictureChange && (
        <div className="mb-6 p-4 rounded-2xl border border-zinc-200/80 bg-zinc-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative size-16 rounded-2xl overflow-hidden bg-white border-2 border-amber-300/70 shadow-2xs flex items-center justify-center shrink-0">
              {displayedPhoto ? (
                <Image
                  src={displayedPhoto}
                  alt="Profile preview"
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <User className="size-7 text-zinc-400" />
              )}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                <Camera className="size-3.5 text-brand-orange" />
                Profile Picture
              </span>
              <span className="text-[11px] text-zinc-500">
                {profilePictureFile
                  ? `${profilePictureFile.name} (${(profilePictureFile.size / 1024).toFixed(1)} KB)`
                  : "Upload a clear portrait photo (JPG, PNG, WEBP — Max 5 MB)"}
              </span>
            </div>
          </div>

          <input
            ref={profileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null
              if (file) onProfilePictureChange(file)
              e.target.value = ""
            }}
          />

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => profileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 border border-zinc-200 hover:border-amber-300 text-xs font-semibold text-zinc-700 hover:text-amber-800 transition-colors cursor-pointer"
            >
              <UploadCloud className="size-3.5" />
              <span>{displayedPhoto ? "Change Photo" : "Upload Photo"}</span>
            </button>
            {profilePictureFile && (
              <button
                type="button"
                onClick={() => onProfilePictureChange(null)}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <X className="size-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <UniInput
          control={control}
          name={"fullName" as FieldPath<TFieldValues>}
          label="Full Name"
          placeholder="Enter full name"
          required
          inputClassName="h-10 text-xs rounded-xl"
          labelClassName="text-xs font-medium text-zinc-700"
        />

        <UniInput
          control={control}
          name={"nationalId" as FieldPath<TFieldValues>}
          label="National ID"
          placeholder="Enter national ID"
          required
          inputClassName="h-10 text-xs rounded-xl"
          labelClassName="text-xs font-medium text-zinc-700"
        />

        <UniInput
          control={control}
          name={"dateOfBirth" as FieldPath<TFieldValues>}
          label="Date of Birth"
          type="date"
          required
          inputClassName="h-10 text-xs rounded-xl"
          labelClassName="text-xs font-medium text-zinc-700"
        />

        <UniSelect
          control={control}
          name={"genderId" as FieldPath<TFieldValues>}
          label="Gender"
          placeholder={isLoadingGenders ? "Loading genders..." : "Select gender"}
          required
          options={genderOptions}
          isLoading={isLoadingGenders}
          labelClassName="text-xs font-medium text-zinc-700"
        />

        <UniInput
          control={control}
          name={"phoneNumber" as FieldPath<TFieldValues>}
          label="Phone Number"
          placeholder="e.g. +20 100 447 2201"
          required
          inputClassName="h-10 text-xs rounded-xl"
          labelClassName="text-xs font-medium text-zinc-700"
        />

        <UniInput
          control={control}
          name={"email" as FieldPath<TFieldValues>}
          label="Email Address"
          type="email"
          placeholder="teacher@example.com"
          required={!isEditMode}
          disabled={isEditMode}
          inputClassName={cn(
            "h-10 text-xs rounded-xl",
            isEditMode && "bg-zinc-50 cursor-not-allowed text-zinc-500"
          )}
          labelClassName="text-xs font-medium text-zinc-700"
        />

        {!isEditMode && (
          <>
            <UniInput
              control={control}
              name={"password" as FieldPath<TFieldValues>}
              label="Password"
              type="password"
              placeholder="password"
              required
              inputClassName="h-10 text-xs rounded-xl"
              labelClassName="text-xs font-medium text-zinc-700"
            />

            <UniInput
              control={control}
              name={"confirmPassword" as FieldPath<TFieldValues>}
              label="Confirm Password"
              type="password"
              placeholder="password"
              required
              inputClassName="h-10 text-xs rounded-xl"
              labelClassName="text-xs font-medium text-zinc-700"
            />
          </>
        )}
      </div>

      {/* Account Status / IsActive toggle */}
      <div className="mt-5">
        <label className="block text-xs font-medium text-zinc-700 mb-2">
          Account Status
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => onIsActiveChange(true)}
            className={cn(
              "flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer",
              isActive
                ? "border-amber-400 bg-[#FFFBEB] ring-1 ring-amber-400/60"
                : "border-zinc-200 bg-white hover:border-zinc-300"
            )}
          >
            <div
              className={cn(
                "size-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                isActive ? "border-amber-500 bg-white" : "border-zinc-300 bg-white"
              )}
            >
              {isActive && <div className="size-2 rounded-full bg-amber-500" />}
            </div>
            <div>
              <div className="text-xs font-semibold text-zinc-900 leading-tight">
                Active
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Teacher account is enabled and can accept bookings
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onIsActiveChange(false)}
            className={cn(
              "flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer",
              !isActive
                ? "border-amber-400 bg-[#FFFBEB] ring-1 ring-amber-400/60"
                : "border-zinc-200 bg-white hover:border-zinc-300"
            )}
          >
            <div
              className={cn(
                "size-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                !isActive ? "border-amber-500 bg-white" : "border-zinc-300 bg-white"
              )}
            >
              {!isActive && <div className="size-2 rounded-full bg-amber-500" />}
            </div>
            <div>
              <div className="text-xs font-semibold text-zinc-900 leading-tight">
                Inactive
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Teacher account is paused
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  ChevronLeft,
  User,
  Mic,
  Video,
  Clock,
  Calendar,
  Wallet,
  Calculator,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BookOpen,
  Sparkles,
} from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import {
  useStudentSessionOffer,
  useStudentTeacherSlots,
  useStudentSessionQuote,
  useStudentTeachers,
  useStudentSubjects,
} from "../hooks/useStudentPortal"
import { StudentSessionSlotItem } from "../types/studentApi.types"

interface StudentTeacherBookingViewProps {
  teacherId: string
}

export function StudentTeacherBookingView({
  teacherId,
}: StudentTeacherBookingViewProps) {
  const router = useRouter()

  const {
    data: offer,
    isLoading: isOfferLoading,
    isError: isOfferError,
    refetch: refetchOffer,
  } = useStudentSessionOffer(teacherId)

  const { data: teachersData } = useStudentTeachers({ page: 1, pageSize: 50 })
  const { data: subjectsData } = useStudentSubjects({ page: 1, pageSize: 50 })

  const [callType, setCallType] = React.useState<string>("video")
  const [durationMinutes, setDurationMinutes] = React.useState<number>(30)
  const [selectedDate, setSelectedDate] = React.useState<string>("")
  const [selectedSlot, setSelectedSlot] =
    React.useState<StudentSessionSlotItem | null>(null)
  const [selectedSubjectId, setSelectedSubjectId] = React.useState<string>("")
  const [notes, setNotes] = React.useState<string>("")
  const [quoteError, setQuoteError] = React.useState<string | null>(null)

  const {
    data: slotsData,
    isLoading: isSlotsLoading,
    isFetching: isSlotsFetching,
  } = useStudentTeacherSlots(teacherId, {
    date: selectedDate || undefined,
    durationMinutes,
  })

  const quoteMutation = useStudentSessionQuote()

  // Initialize defaults from offer
  React.useEffect(() => {
    if (!offer) return
    if (offer.defaultDurationMinutes) {
      setDurationMinutes(offer.defaultDurationMinutes)
    }
    if (offer.callTypes && offer.callTypes.length > 0) {
      const preferred =
        offer.callTypes.find((c) => c.callType.toLowerCase() === "video") ||
        offer.callTypes[0]
      setCallType(preferred.callType)
    }
  }, [offer])

  // Initialize default date from slotsData.days
  React.useEffect(() => {
    if (!selectedDate && slotsData?.days && slotsData.days.length > 0) {
      const firstAvailDay =
        slotsData.days.find((d) => d.hasAvailableSlot) || slotsData.days[0]
      if (firstAvailDay?.date) {
        setSelectedDate(firstAvailDay.date)
      }
    } else if (!selectedDate && slotsData?.date) {
      setSelectedDate(slotsData.date)
    }
  }, [slotsData, selectedDate])

  // Build available subject options with IDs from teacher specializations or student subjects
  const subjectOptions = React.useMemo(() => {
    const matchedTeacher = teachersData?.items?.find((t) => t.id === teacherId)
    const fromSpecializations =
      matchedTeacher?.specializations
        ?.filter((s) => s.subjectId && s.subjectName)
        .map((s) => ({ id: s.subjectId, name: s.subjectName })) || []

    if (fromSpecializations.length > 0) return fromSpecializations

    const studentSubjects = subjectsData?.items || []
    if (offer?.subjects && offer.subjects.length > 0) {
      return offer.subjects.map((subjName) => {
        const match = studentSubjects.find(
          (st) => st.name.toLowerCase() === subjName.toLowerCase()
        )
        return {
          id: match?.id || subjName,
          name: subjName,
        }
      })
    }

    return studentSubjects.map((s) => ({ id: s.id, name: s.name }))
  }, [teachersData?.items, subjectsData?.items, teacherId, offer?.subjects])

  React.useEffect(() => {
    if (!selectedSubjectId && subjectOptions.length > 0) {
      setSelectedSubjectId(subjectOptions[0].id)
    }
  }, [subjectOptions, selectedSubjectId])

  const durationChoices = React.useMemo(() => {
    const max = offer?.maxDurationMinutes || 60
    const base = [15, 30, 45, 60, 90, 120].filter((d) => d <= max)
    if (offer?.defaultDurationMinutes && !base.includes(offer.defaultDurationMinutes)) {
      base.push(offer.defaultDurationMinutes)
      base.sort((a, b) => a - b)
    }
    return base.length > 0 ? base : [30, 60]
  }, [offer?.defaultDurationMinutes, offer?.maxDurationMinutes])

  const handleRequestQuote = async (e: React.FormEvent) => {
    e.preventDefault()
    setQuoteError(null)

    if (!selectedSlot) {
      setQuoteError("Please choose an available time slot first.")
      return
    }

    const effectiveDate = selectedDate || slotsData?.date || new Date().toISOString()

    try {
      await quoteMutation.mutateAsync({
        teacherId,
        callType,
        date: effectiveDate,
        startTime: selectedSlot.startTime,
        durationMinutes,
        subjectId: selectedSubjectId || "",
        notes: notes.trim(),
      })
    } catch (err: any) {
      setQuoteError(
        err?.response?.data?.message ||
          "Could not calculate session quote. Please verify your selection and try again."
      )
    }
  }

  const quoteResult = quoteMutation.data

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={offer?.teacherName ? `Session with ${offer.teacherName}` : "Book Session"}
        description="Inspect teacher rates, select an open time slot, and calculate a session quote."
      />

      <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push("/student/teachers")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <ChevronLeft className="size-4" />
            <span>Back to My Teachers</span>
          </button>

          {offer && (
            <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200/80 text-xs">
              <Wallet className="size-4 text-brand-orange" />
              <span className="font-semibold text-amber-900">Your Points Balance:</span>
              <span className="font-extrabold text-zinc-900">
                {offer.pointsBalance ?? 0} pts
              </span>
            </div>
          )}
        </div>

        {isOfferLoading ? (
          <div className="p-16 rounded-3xl bg-white border border-zinc-200/80 flex flex-col items-center justify-center gap-3">
            <Loader2 className="size-8 animate-spin text-brand-orange" />
            <p className="text-xs font-semibold text-zinc-500">
              Loading teacher offer and availability...
            </p>
          </div>
        ) : isOfferError || !offer ? (
          <div className="p-12 rounded-3xl bg-white border border-rose-200 text-center flex flex-col items-center gap-3">
            <AlertCircle className="size-10 text-rose-500" />
            <h3 className="text-base font-bold text-zinc-900">
              Could not load session offer
            </h3>
            <button
              type="button"
              onClick={() => refetchOffer()}
              className="px-5 py-2.5 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Offer Configuration + Slots Picker */}
            <form
              onSubmit={handleRequestQuote}
              className="lg:col-span-2 flex flex-col gap-6"
            >
              {/* Teacher Summary */}
              <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative size-16 rounded-2xl bg-amber-50 border border-amber-200 text-brand-orange flex items-center justify-center overflow-hidden shrink-0">
                    {offer.profilePhotoUrl ? (
                      <Image
                        src={offer.profilePhotoUrl}
                        alt={offer.teacherName}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <User className="size-8" />
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="text-lg font-extrabold text-zinc-900">
                      {offer.teacherName}
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {offer.subjects?.map((s, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200/60"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {offer.isTeacherAvailable !== null && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      offer.isTeacherAvailable
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {offer.isTeacherAvailable ? "Available Now" : "Scheduled Only"}
                  </span>
                )}
              </div>

              {/* Step 1: Call Type & Duration & Subject */}
              <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
                <h3 className="text-sm font-extrabold text-zinc-900">
                  1. Session Format & Subject
                </h3>

                {/* Call Types */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {offer.callTypes?.map((ct) => {
                    const isSelected = callType === ct.callType
                    const isVideo = ct.callType.toLowerCase() === "video"
                    return (
                      <button
                        key={ct.callType}
                        type="button"
                        onClick={() => setCallType(ct.callType)}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? "bg-brand-orange text-white border-brand-orange shadow-sm"
                            : "bg-zinc-50 text-zinc-800 border-zinc-200 hover:bg-zinc-100"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`size-10 rounded-xl flex items-center justify-center ${
                              isSelected ? "bg-white/20 text-white" : "bg-white text-brand-orange"
                            }`}
                          >
                            {isVideo ? <Video className="size-5" /> : <Mic className="size-5" />}
                          </span>
                          <div>
                            <span className="text-sm font-extrabold capitalize block">
                              {ct.callType} Call
                            </span>
                            <span
                              className={`text-[11px] ${
                                isSelected ? "text-white/90" : "text-zinc-500"
                              }`}
                            >
                              {ct.pointsPerMinute !== null
                                ? `${ct.pointsPerMinute} pts/min`
                                : ct.rateSource || "Standard Rate"}
                            </span>
                          </div>
                        </div>

                        {ct.priceForDefaultDuration !== null && (
                          <span
                            className={`text-xs font-extrabold ${
                              isSelected ? "text-white" : "text-zinc-900"
                            }`}
                          >
                            {ct.priceForDefaultDuration} pts
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* Duration & Subject */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="flex flex-col gap-2">
                    <label className="font-bold text-zinc-700">
                      Duration (Max {offer.maxDurationMinutes} mins)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {durationChoices.map((dur) => (
                        <button
                          key={dur}
                          type="button"
                          onClick={() => {
                            setDurationMinutes(dur)
                            setSelectedSlot(null)
                          }}
                          className={`px-3.5 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                            durationMinutes === dur
                              ? "bg-brand-orange text-white shadow-2xs"
                              : "bg-[#243B53] text-white hover:bg-[#1E3348]"
                          }`}
                        >
                          {dur} mins
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="font-bold text-zinc-700">Subject</label>
                    <select
                      value={selectedSubjectId}
                      onChange={(e) => setSelectedSubjectId(e.target.value)}
                      className="h-10 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold text-zinc-800 focus:outline-hidden focus:ring-2 focus:ring-brand-orange/40"
                    >
                      {subjectOptions.length === 0 && (
                        <option value="">Default Subject</option>
                      )}
                      {subjectOptions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 2: Days & Available Time Slots */}
              <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-zinc-900">
                    2. Choose Day & Available Time Slot
                  </h3>
                  {isSlotsFetching && (
                    <Loader2 className="size-4 animate-spin text-brand-orange" />
                  )}
                </div>

                {/* Days Carousel */}
                {slotsData?.days && slotsData.days.length > 0 && (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {slotsData.days.map((day) => {
                      const isDaySelected =
                        (selectedDate || slotsData.date) === day.date
                      return (
                        <button
                          key={day.date}
                          type="button"
                          onClick={() => {
                            setSelectedDate(day.date)
                            setSelectedSlot(null)
                          }}
                          className={`min-w-[82px] p-3 rounded-2xl border flex flex-col items-center gap-1 transition-all cursor-pointer shrink-0 ${
                            isDaySelected
                              ? "bg-brand-orange text-white border-brand-orange shadow-sm"
                              : day.hasAvailableSlot
                              ? "bg-zinc-50 text-zinc-800 border-zinc-200 hover:border-brand-orange"
                              : "bg-zinc-50 text-zinc-400 border-zinc-100 opacity-60"
                          }`}
                        >
                          <span className="text-[10px] font-bold uppercase">
                            {day.dayName?.slice(0, 3)}
                          </span>
                          <span className="text-lg font-extrabold">{day.dayOfMonth}</span>
                          <span
                            className={`size-1.5 rounded-full ${
                              day.hasAvailableSlot
                                ? isDaySelected
                                  ? "bg-white"
                                  : "bg-emerald-500"
                                : "bg-zinc-300"
                            }`}
                          />
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* Time Slots Grid */}
                {isSlotsLoading ? (
                  <div className="p-8 flex items-center justify-center gap-2 text-xs text-zinc-500">
                    <Loader2 className="size-5 animate-spin text-brand-orange" />
                    <span>Checking available slots...</span>
                  </div>
                ) : slotsData?.slots && slotsData.slots.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {slotsData.slots.map((slot, idx) => {
                      const isSlotSelected =
                        selectedSlot?.startTime === slot.startTime
                      return (
                        <button
                          key={`${slot.startTime}-${idx}`}
                          type="button"
                          disabled={!slot.isAvailable}
                          onClick={() => setSelectedSlot(slot)}
                          title={slot.unavailableReason || undefined}
                          className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-0.5 ${
                            !slot.isAvailable
                              ? "bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed line-through"
                              : isSlotSelected
                              ? "bg-brand-orange text-white border-brand-orange shadow-2xs cursor-pointer"
                              : "bg-[#243B53] hover:bg-[#1E3348] text-white border-[#243B53] cursor-pointer"
                          }`}
                        >
                          <span>{slot.time || slot.startTime}</span>
                          {slot.endTimeLabel && (
                            <span className="text-[10px] opacity-80">
                              â†’ {slot.endTimeLabel}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 text-center text-xs text-zinc-500">
                    No open time slots found for this date and duration. Try selecting another day.
                  </div>
                )}
              </div>

              {/* Step 3: Notes & Get Quote Button */}
              <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4">
                <h3 className="text-sm font-extrabold text-zinc-900">
                  3. Session Notes & Quote Calculation
                </h3>

                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional topics or questions you want to focus on during the session..."
                  className="w-full p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-brand-orange/40"
                />

                {quoteError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{quoteError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={quoteMutation.isPending || !selectedSlot}
                  className="w-full py-3 px-5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {quoteMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Calculator className="size-4" />
                  )}
                  <span>
                    {quoteMutation.isPending
                      ? "Calculating Quote..."
                      : "Calculate Session Quote"}
                  </span>
                </button>
              </div>
            </form>

            {/* Right Column: Live Selection & Quote Summary */}
            <div className="flex flex-col gap-5">
              <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-4 sticky top-24">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-brand-orange" />
                  <h3 className="text-sm font-extrabold text-zinc-900">
                    Session Summary & Quote
                  </h3>
                </div>

                <div className="flex flex-col gap-2.5 text-xs pt-2 border-t border-zinc-100">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Teacher</span>
                    <span className="font-bold text-zinc-900">{offer.teacherName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Call Type</span>
                    <span className="font-bold text-zinc-900 capitalize">{callType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Duration</span>
                    <span className="font-bold text-zinc-900">{durationMinutes} mins</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Selected Slot</span>
                    <span className="font-bold text-brand-orange">
                      {selectedSlot ? selectedSlot.time || selectedSlot.startTime : "Not selected"}
                    </span>
                  </div>
                </div>

                {/* Rendered Quote Result from POST /sessions/quote */}
                {quoteResult && (
                  <div className="mt-2 p-4 rounded-2xl bg-gradient-to-br from-[#243B53] to-[#1E3A54] text-white flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Calculated Quote
                      </span>
                      <CheckCircle2 className="size-4 text-emerald-400" />
                    </div>

                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-extrabold text-brand-orange">
                        {quoteResult.totalPoints ??
                          quoteResult.requiredPoints ??
                          quoteResult.estimatedPoints ??
                          quoteResult.pointsCost ??
                          quoteResult.price ??
                          0}
                      </span>
                      <span className="text-xs text-zinc-300 font-semibold">Points</span>
                    </div>

                    <div className="flex flex-col gap-1 text-[11px] text-zinc-300 pt-2 border-t border-white/10">
                      {quoteResult.pointsPerMinute !== undefined && (
                        <div className="flex justify-between">
                          <span>Rate:</span>
                          <span className="font-bold text-white">
                            {quoteResult.pointsPerMinute} pts/min
                          </span>
                        </div>
                      )}
                      {quoteResult.pointsBalance !== undefined && (
                        <div className="flex justify-between">
                          <span>Your Balance:</span>
                          <span className="font-bold text-white">
                            {quoteResult.pointsBalance} pts
                          </span>
                        </div>
                      )}
                      {quoteResult.hasSufficientBalance !== undefined && (
                        <div className="flex justify-between">
                          <span>Balance Status:</span>
                          <span
                            className={`font-bold ${
                              quoteResult.hasSufficientBalance
                                ? "text-emerald-300"
                                : "text-rose-300"
                            }`}
                          >
                            {quoteResult.hasSufficientBalance
                              ? "Sufficient Balance"
                              : "Insufficient Points"}
                          </span>
                        </div>
                      )}
                      {quoteResult.message && (
                        <p className="text-amber-200 mt-1">{quoteResult.message}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

"use client"

import * as React from "react"
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"
import {
  useAddTeacherTimeSlots,
  useTeacherTimeSlots,
} from "../hooks/useTeacherTimeSlots"
import type { CreateTeacherTimeSlotItem } from "../types/teacherApi.types"

const DAYS_OF_WEEK = [
  { value: 0, label: "Sunday", short: "Sun" },
  { value: 1, label: "Monday", short: "Mon" },
  { value: 2, label: "Tuesday", short: "Tue" },
  { value: 3, label: "Wednesday", short: "Wed" },
  { value: 4, label: "Thursday", short: "Thu" },
  { value: 5, label: "Friday", short: "Fri" },
  { value: 6, label: "Saturday", short: "Sat" },
]

interface DraftSlotRow {
  tempId: string
  dayOfWeek: number
  startTime: string // "HH:mm"
  endTime: string   // "HH:mm"
}

function toTimeSpan(hhmm: string): string {
  const trimmed = hhmm.trim()
  if (!trimmed) return "00:00:00"
  const parts = trimmed.split(":")
  const h = (parts[0] || "00").padStart(2, "0")
  const m = (parts[1] || "00").padStart(2, "0")
  const s = (parts[2] || "00").padStart(2, "0")
  return `${h}:${m}:${s}`
}

function parseMinutes(timeStr?: string | null): number {
  if (!timeStr) return 0
  const [hStr, mStr] = timeStr.split(":")
  const h = Number(hStr)
  const m = Number(mStr)
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0
  return h * 60 + m
}

function formatDisplayTime(timeStr?: string | null): string {
  if (!timeStr) return "—"
  const [hStr, mStr] = timeStr.split(":")
  const h = Number(hStr)
  const m = Number(mStr)
  if (!Number.isFinite(h) || !Number.isFinite(m)) return timeStr
  const suffix = h >= 12 ? "PM" : "AM"
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`
}

function makeDraftRow(dayOfWeek = 0): DraftSlotRow {
  return {
    tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dayOfWeek,
    startTime: "16:00",
    endTime: "18:00",
  }
}

export function TeacherTimeSlotsPage() {
  const { data, isLoading, isError, refetch, isFetching } =
    useTeacherTimeSlots()
  const addSlotsMutation = useAddTeacherTimeSlots()

  const [draftRows, setDraftRows] = React.useState<DraftSlotRow[]>([
    makeDraftRow(0),
  ])
  const [selectedDayFilter, setSelectedDayFilter] = React.useState<
    number | "all"
  >("all")

  const timeSlots = React.useMemo(() => data?.timeSlots ?? [], [data?.timeSlots])

  const groupedByDay = React.useMemo(() => {
    return DAYS_OF_WEEK.map((day) => {
      const slots = timeSlots
        .filter((s) => s.dayOfWeek === day.value)
        .sort((a, b) => parseMinutes(a.startTime) - parseMinutes(b.startTime))
      return {
        ...day,
        slots,
      }
    })
  }, [timeSlots])

  const visibleDays = React.useMemo(() => {
    if (selectedDayFilter === "all") return groupedByDay
    return groupedByDay.filter((d) => d.value === selectedDayFilter)
  }, [groupedByDay, selectedDayFilter])

  const stats = React.useMemo(() => {
    const activeDays = new Set(timeSlots.map((s) => s.dayOfWeek)).size
    const totalMinutes = timeSlots.reduce((acc, s) => {
      const diff = parseMinutes(s.endTime) - parseMinutes(s.startTime)
      return acc + (diff > 0 ? diff : 0)
    }, 0)
    const weeklyHours = (totalMinutes / 60).toFixed(1).replace(/\.0$/, "")
    return {
      totalSlots: timeSlots.length,
      activeDays,
      weeklyHours,
    }
  }, [timeSlots])

  const handleUpdateDraft = (
    tempId: string,
    patch: Partial<Omit<DraftSlotRow, "tempId">>
  ) => {
    setDraftRows((prev) =>
      prev.map((row) => (row.tempId === tempId ? { ...row, ...patch } : row))
    )
  }

  const handleAddDraftRow = () => {
    const lastDay = draftRows[draftRows.length - 1]?.dayOfWeek ?? 0
    setDraftRows((prev) => [...prev, makeDraftRow((lastDay + 1) % 7)])
  }

  const handleRemoveDraftRow = (tempId: string) => {
    setDraftRows((prev) =>
      prev.length > 1 ? prev.filter((r) => r.tempId !== tempId) : prev
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    for (let i = 0; i < draftRows.length; i++) {
      const row = draftRows[i]
      if (!row.startTime || !row.endTime) {
        toast.error(`Please select both start and end time for slot #${i + 1}.`)
        return
      }
      if (parseMinutes(row.endTime) <= parseMinutes(row.startTime)) {
        const dayLabel =
          DAYS_OF_WEEK.find((d) => d.value === row.dayOfWeek)?.label || "Slot"
        toast.error(
          `${dayLabel} (slot #${i + 1}): End time must be after start time.`
        )
        return
      }
    }

    const slots: CreateTeacherTimeSlotItem[] = draftRows.map((row) => ({
      dayOfWeek: row.dayOfWeek,
      startTime: toTimeSpan(row.startTime),
      endTime: toTimeSpan(row.endTime),
    }))

    try {
      await addSlotsMutation.mutateAsync({ slots })
      toast.success(
        slots.length === 1
          ? "Time slot added successfully!"
          : `${slots.length} time slots added successfully!`
      )
      setDraftRows([makeDraftRow(0)])
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.response?.data?.detail ||
        "Failed to add time slots. Please check for overlapping times."
      toast.error(msg)
    }
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-xl bg-amber-50 text-brand-orange border border-amber-200/60">
              <CalendarDays className="size-5" />
            </span>
            <h1 className="text-xl font-extrabold text-zinc-900 tracking-tight">
              My Weekly Availability
            </h1>
            {data?.teacherName && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200/60">
                {data.teacherName}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500">
            View your published weekly teaching slots and add new availability
            windows for students to book live sessions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer self-start md:self-auto disabled:opacity-60"
        >
          <RefreshCw
            className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          <span>Refresh Schedule</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-4">
          <div className="size-12 rounded-2xl bg-amber-50 text-brand-orange border border-amber-200/60 flex items-center justify-center shrink-0">
            <Clock className="size-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-zinc-900 block leading-none">
              {stats.totalSlots}
            </span>
            <span className="text-xs font-semibold text-zinc-500 mt-1 block">
              Published Time Slots
            </span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-4">
          <div className="size-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center shrink-0">
            <Calendar className="size-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-zinc-900 block leading-none">
              {stats.activeDays} / 7
            </span>
            <span className="text-xs font-semibold text-zinc-500 mt-1 block">
              Active Days per Week
            </span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex items-center gap-4">
          <div className="size-12 rounded-2xl bg-sky-50 text-sky-600 border border-sky-200/60 flex items-center justify-center shrink-0">
            <Sparkles className="size-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-zinc-900 block leading-none">
              {stats.weeklyHours}h
            </span>
            <span className="text-xs font-semibold text-zinc-500 mt-1 block">
              Total Weekly Hours
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Add Time Slots Form + Current Weekly Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Add New Time Slots Card */}
        <section className="lg:col-span-5 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Add Availability Slots
              </h2>
              <p className="text-xs text-zinc-500">
                Add one or multiple weekly time windows at once
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddDraftRow}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/70 text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="size-3.5" />
              <span>Add Row</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              {draftRows.map((row, index) => (
                <div
                  key={row.tempId}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
                      Slot #{index + 1}
                    </span>
                    {draftRows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveDraftRow(row.tempId)}
                        className="p-1 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Remove row"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Day of Week Select */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-zinc-600">
                      Day of Week
                    </label>
                    <select
                      value={row.dayOfWeek}
                      onChange={(e) =>
                        handleUpdateDraft(row.tempId, {
                          dayOfWeek: Number(e.target.value),
                        })
                      }
                      className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-xs font-semibold text-zinc-900 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15 cursor-pointer"
                    >
                      {DAYS_OF_WEEK.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Start & End Time */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-zinc-600">
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={row.startTime}
                        onChange={(e) =>
                          handleUpdateDraft(row.tempId, {
                            startTime: e.target.value,
                          })
                        }
                        required
                        className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-xs font-semibold text-zinc-900 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-zinc-600">
                        End Time
                      </label>
                      <input
                        type="time"
                        value={row.endTime}
                        onChange={(e) =>
                          handleUpdateDraft(row.tempId, {
                            endTime: e.target.value,
                          })
                        }
                        required
                        className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-xs font-semibold text-zinc-900 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/15"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={addSlotsMutation.isPending}
              className="w-full py-3 px-5 rounded-xl bg-brand-orange hover:brightness-105 text-white font-extrabold text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {addSlotsMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Saving Time Slots...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-4" />
                  <span>
                    Save {draftRows.length}{" "}
                    {draftRows.length === 1 ? "Time Slot" : "Time Slots"}
                  </span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right: Published Weekly Schedule */}
        <section className="lg:col-span-7 p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-zinc-900">
                Current Weekly Schedule
              </h2>
              <p className="text-xs text-zinc-500">
                Your live availability slots visible to students
              </p>
            </div>
          </div>

          {/* Day Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDayFilter("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                selectedDayFilter === "all"
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-zinc-50 text-zinc-600 border-zinc-200/80 hover:border-brand-orange"
              }`}
            >
              All Days ({timeSlots.length})
            </button>
            {groupedByDay.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => setSelectedDayFilter(d.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedDayFilter === d.value
                    ? "bg-brand-orange text-white border-brand-orange"
                    : d.slots.length > 0
                    ? "bg-amber-50/70 text-amber-900 border-amber-200/70 hover:border-brand-orange"
                    : "bg-zinc-50 text-zinc-400 border-zinc-200/70 hover:text-zinc-700"
                }`}
              >
                {d.short}
                {d.slots.length > 0 ? ` (${d.slots.length})` : ""}
              </button>
            ))}
          </div>

          {/* Schedule Content */}
          {isLoading ? (
            <div className="p-12 flex flex-col items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
              <Loader2 className="size-6 animate-spin text-brand-orange" />
              <span>Loading your weekly time slots...</span>
            </div>
          ) : isError ? (
            <div className="p-10 rounded-2xl bg-rose-50/50 border border-rose-200 text-center flex flex-col items-center gap-3">
              <AlertCircle className="size-8 text-rose-500" />
              <p className="text-sm font-bold text-zinc-900">
                Unable to load your time slots
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {visibleDays.map((day) => (
                <div
                  key={day.value}
                  className="p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/70 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-zinc-900 flex items-center gap-2">
                      <span
                        className={`size-2 rounded-full ${
                          day.slots.length > 0
                            ? "bg-emerald-500"
                            : "bg-zinc-300"
                        }`}
                      />
                      {day.label}
                    </span>
                    <span className="text-[11px] font-semibold text-zinc-400">
                      {day.slots.length}{" "}
                      {day.slots.length === 1 ? "slot" : "slots"}
                    </span>
                  </div>

                  {day.slots.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {day.slots.map((slot) => (
                        <div
                          key={slot.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-200/80 text-xs font-bold text-zinc-800 shadow-2xs"
                        >
                          <Clock className="size-3.5 text-brand-orange" />
                          <span>
                            {formatDisplayTime(slot.startTime)} –{" "}
                            {formatDisplayTime(slot.endTime)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[11px] text-zinc-400 italic">
                      No availability set for {day.label}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

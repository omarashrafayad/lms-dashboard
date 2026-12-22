"use client"

import * as React from "react"
import Link from "next/link"
import { PageHeader } from "@/components/layout/PageHeader"
import { Pencil, Archive, ChevronRight, Loader2, ArrowLeft, BookOpen, Layers, Lock } from "lucide-react"
import { LessonOverviewCard } from "../components/lesson/LessonOverviewCard"
import { LessonVideosCard } from "../components/lesson/LessonVideosCard"
import { LessonPdfCard } from "../components/lesson/LessonPdfCard"
import { LessonQuizCard } from "../components/lesson/LessonQuizCard"
import { LessonSettingsCard } from "../components/lesson/LessonSettingsCard"
import { LessonContentModelCard } from "../components/lesson/LessonContentModelCard"
import {
  useLessonDetail,
  useLessonVideos,
  useLessonPdfs,
  useLessonQuizzes,
} from "../hooks/useCurriculum"

export interface CurriculumLessonPageProps {
  subjectId: string
  lessonId: string
}

export default function CurriculumLessonPage({
  subjectId,
  lessonId,
}: CurriculumLessonPageProps) {
  const { data: lesson, isLoading, isError } = useLessonDetail(subjectId, lessonId)
  const { data: videos = [] } = useLessonVideos(lessonId)
  const { data: pdfs = [] } = useLessonPdfs(lessonId)
  const { data: quizzes = [] } = useLessonQuizzes(lessonId)

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full">
        <PageHeader title="Lesson" description="Loading content..." />
        <main className="flex-1 p-8 flex items-center justify-center">
          <Loader2 className="size-6 text-brand-orange animate-spin" />
        </main>
      </div>
    )
  }

  if (isError || !lesson) {
    return (
      <div className="flex flex-col min-h-full">
        <PageHeader title="Lesson Not Found" description="Could not load lesson details." />
        <main className="flex-1 p-8 flex flex-col items-center justify-center gap-4 text-center">
          <p className="text-sm text-zinc-500">
            The requested lesson could not be found or failed to load.
          </p>
          <Link
            href={`/curriculum/${subjectId}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#243B53] hover:bg-[#1E3348] text-white text-xs font-semibold shadow-2xs"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Subject</span>
          </Link>
        </main>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-full">
      <PageHeader
        title={lesson.name!}
        description="Lesson content, videos, PDF, quiz, and access settings for this lesson."
      />

      <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 max-w-[1400px] w-full">
        {/* Breadcrumb row */}
        <div className="flex items-center gap-2 text-xs font-medium text-[#243B53]/70">
          <Link
            href="/curriculum"
            className="hover:text-[#243B53] transition-colors"
          >
            Curriculum
          </Link>
          <ChevronRight className="size-3 text-zinc-400" />
          <Link
            href={`/curriculum/${subjectId}`}
            className="hover:text-[#243B53] transition-colors"
          >
            Subject
          </Link>
          <ChevronRight className="size-3 text-zinc-400" />
          <span className="font-bold text-[#243B53]">{lesson.name}</span>
        </div>

        {/* Navy + Orange Lesson Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#243B53] via-[#2B4662] to-[#1E3A54] text-white p-6 md:p-7 shadow-md border border-[#243B53]/20 flex flex-col gap-4">
          <div className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-[#FFB543]/22 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 size-56 rounded-full bg-[#F59E0B]/12 blur-3xl" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F59E0B]/20 text-[#FFD27D] border border-[#FFB543]/35">
                  <Layers className="size-3.5 text-[#FFB543]" />
                  Lesson {lesson.lessonOrder}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-400/15 text-emerald-200 border border-emerald-400/30">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  {lesson.status || "Active"}
                </span>
              </div>

              <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
                {lesson.name}
              </h2>
            </div>

            {/* Right Action buttons */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-[#1E3348] text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>Edit Lesson</span>
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white/10 hover:bg-rose-500/20 border border-white/20 hover:border-rose-300/40 text-rose-200 text-xs font-semibold transition-all cursor-pointer"
              >
                <Archive className="size-3.5" />
                <span>Archive</span>
              </button>
            </div>
          </div>

          {/* Bottom Meta Row */}
          <div className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-200/85 pt-3 border-t border-white/15">
            <div className="inline-flex items-center gap-1.5">
              <BookOpen className="size-3.5 text-[#FFB543]" />
              <span>Subject:</span>
              <span className="font-bold text-white">
                {lesson.name || "Curriculum"}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <Layers className="size-3.5 text-[#FFB543]" />
              <span>Order:</span>
              <span className="font-bold text-white">#{lesson.lessonOrder}</span>
            </div>
            {lesson.accessType && (
              <div className="inline-flex items-center gap-1.5">
                <Lock className="size-3.5 text-[#FFB543]" />
                <span>Access:</span>
                <span className="font-bold text-[#FFD27D]">{lesson.accessType}</span>
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <LessonOverviewCard
              description={lesson.description || lesson.overview?.description || "No description provided."}
              order={lesson.lessonOrder}
              duration={lesson.duration || lesson.overview?.duration || "30 min"}
              access={lesson.access || lesson.accessType || lesson.overview?.access || "Premium"}
            />

            <LessonVideosCard lessonId={lessonId} />

            <LessonPdfCard lessonId={lessonId} />

            <LessonQuizCard lessonId={lessonId} />
          </div>

          {/* Right Column (4 cols): Access & Offline Settings, Lesson Content Model */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <LessonSettingsCard
              settings={
                lesson.settings || {
                  freePlanFirstVideoOnly: false,
                  premiumContent: true,
                  videoOfflineDownload: true,
                  pdfOfflineDownload: true,
                }
              }
            />

            <LessonContentModelCard
              videosCount={videos.length}
              pdfCount={pdfs.length}
              quizCount={quizzes.length}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

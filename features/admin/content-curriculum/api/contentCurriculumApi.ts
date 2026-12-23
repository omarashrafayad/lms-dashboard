import clientAxios from "@/lib/axios/clientAxios"
import {
  PagedResponse,
  ContentCurriculumQueryParams,
  ContentPdfItem,
  ContentQuizItem,
  ContentVideoItem,
  CurriculumChapterItem,
  CurriculumUnitItem,
  CurriculumLessonItem,
} from "../types/contentCurriculum.types"

// 1. PDFs
export const getPdfsPaged = async (
  params?: ContentCurriculumQueryParams
): Promise<PagedResponse<ContentPdfItem>> => {
  const res = await clientAxios.get("/content/pdfs/getall", {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 10,
    },
  })
  return res.data?.data ?? res.data
}

export const deletePdf = async (pdfId: string): Promise<void> => {
  await clientAxios.delete(`/content/pdfs/${pdfId}`)
}

export const updatePdfStatus = async (
  item: ContentPdfItem,
  nextStatus: boolean
): Promise<ContentPdfItem> => {
  const res = await clientAxios.put(`/content/pdfs/${item.id}`, {
    title: item.title || "",
    isOfflineAvailable: Boolean(item.isOfflineAvailable),
    status: nextStatus,
  })
  return res.data?.data ?? res.data
}

// 2. Quizzes
export const getQuizzesPaged = async (
  params?: ContentCurriculumQueryParams
): Promise<PagedResponse<ContentQuizItem>> => {
  const res = await clientAxios.get("/content/quizzes", {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 10,
    },
  })
  return res.data?.data ?? res.data
}

export const deleteQuiz = async (quizId: string): Promise<void> => {
  await clientAxios.delete(`/content/quizzes/${quizId}`)
}

export const updateQuizStatus = async (
  item: ContentQuizItem,
  nextStatus: boolean
): Promise<ContentQuizItem> => {
  const res = await clientAxios.put(`/content/quizzes/${item.id}`, {
    title: item.title || "",
    passingScore: Number(item.passingScore ?? 50),
    timeLimit: Number(item.timeLimit ?? 0),
    isPublished: Boolean(item.isPublished),
    status: nextStatus,
  })
  return res.data?.data ?? res.data
}

// 3. Videos
export const getVideosPaged = async (
  params?: ContentCurriculumQueryParams
): Promise<PagedResponse<ContentVideoItem>> => {
  const res = await clientAxios.get("/content/videos", {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 10,
    },
  })
  return res.data?.data ?? res.data
}

export const deleteVideo = async (videoId: string): Promise<void> => {
  await clientAxios.delete(`/content/videos/${videoId}`)
}

export const updateVideoStatus = async (
  item: ContentVideoItem,
  nextStatus: boolean
): Promise<ContentVideoItem> => {
  const res = await clientAxios.put(`/content/videos/${item.id}`, {
    title: item.title || "",
    duration: Number(item.duration ?? 0),
    order: Number(item.order ?? 0),
    isFree: Boolean(item.isFree),
    isPremium: Boolean(item.isPremium),
    isOfflineAvailable: Boolean(item.isOfflineAvailable),
    status: nextStatus,
  })
  return res.data?.data ?? res.data
}

// 4. Chapters
export const getChaptersPaged = async (
  params?: ContentCurriculumQueryParams & { subjectId?: string }
): Promise<PagedResponse<CurriculumChapterItem>> => {
  const res = await clientAxios.get("/curriculum/chapters", {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 10,
      ...(params?.subjectId ? { subjectId: params.subjectId } : {}),
    },
  })
  return res.data?.data ?? res.data
}

export const deleteChapter = async (chapterId: string): Promise<void> => {
  await clientAxios.delete(`/curriculum/chapters/${chapterId}`)
}

export const updateChapterStatus = async (
  item: CurriculumChapterItem,
  nextStatus: boolean
): Promise<CurriculumChapterItem> => {
  const res = await clientAxios.put(`/curriculum/chapters/${item.id}`, {
    chapterId: item.id,
    name: item.name || "",
    description: item.description || "",
    order: Number(item.order ?? 0),
    status: nextStatus,
  })
  return res.data?.data ?? res.data
}

// 5. Units
export const getUnitsPaged = async (
  params?: ContentCurriculumQueryParams
): Promise<PagedResponse<CurriculumUnitItem>> => {
  const res = await clientAxios.get("/curriculum/units", {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 10,
    },
  })
  return res.data?.data ?? res.data
}

export const deleteUnit = async (unitId: string): Promise<void> => {
  await clientAxios.delete(`/curriculum/units/${unitId}`)
}

export const updateUnitStatus = async (
  item: CurriculumUnitItem,
  nextStatus: boolean
): Promise<CurriculumUnitItem> => {
  const res = await clientAxios.put(`/curriculum/units/${item.id}`, {
    unitId: item.id,
    name: item.name || "",
    description: item.description || "",
    order: Number(item.order ?? 0),
    status: nextStatus,
  })
  return res.data?.data ?? res.data
}

// 6. Lessons
export const getLessonsPaged = async (
  params?: ContentCurriculumQueryParams
): Promise<PagedResponse<CurriculumLessonItem>> => {
  const res = await clientAxios.get("/curriculum/lessons", {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 10,
    },
  })
  return res.data?.data ?? res.data
}

export const deleteLesson = async (lessonId: string): Promise<void> => {
  await clientAxios.delete(`/curriculum/lessons/${lessonId}`)
}

export const updateLessonStatus = async (
  item: CurriculumLessonItem,
  nextStatus: boolean
): Promise<CurriculumLessonItem> => {
  const res = await clientAxios.put(`/curriculum/lessons/${item.id}`, {
    lessonId: item.id,
    courseId: item.courseId ?? null,
    unitId: item.unitId ?? null,
    name: item.name || "",
    description: item.description || "",
    lessonOrder: Number(item.lessonOrder ?? 0),
    duration: item.duration ?? null,
    accessType: item.accessType ?? null,
    status: nextStatus,
    videoUrl: item.videoUrl ?? null,
    videoFileName: item.videoFileName ?? null,
    videoFileSize: item.videoFileSize ?? null,
    videoFormat: item.videoFormat ?? null,
    isOfflineAvailable: Boolean(item.isOfflineAvailable),
  })
  return res.data?.data ?? res.data
}


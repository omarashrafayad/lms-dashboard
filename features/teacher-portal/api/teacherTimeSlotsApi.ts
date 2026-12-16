import clientAxios from "@/lib/axios/clientAxios"
import type {
  AddTeacherTimeSlotsPayload,
  TeacherTimeSlotsResponse,
} from "../types/teacherApi.types"

const unwrap = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data) as T
}

export async function getMyTeacherTimeSlots(): Promise<TeacherTimeSlotsResponse> {
  const res = await clientAxios.get("/teachers/me/timeslots")
  return unwrap<TeacherTimeSlotsResponse>(res)
}

export async function addMyTeacherTimeSlots(
  payload: AddTeacherTimeSlotsPayload
): Promise<TeacherTimeSlotsResponse> {
  const res = await clientAxios.post("/teachers/me/timeslots", payload)
  return unwrap<TeacherTimeSlotsResponse>(res)
}

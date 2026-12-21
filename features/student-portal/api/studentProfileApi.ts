import clientAxios from "@/lib/axios/clientAxios"

const unwrap = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data) as T
}

export interface MobileStudentMeResponse {
  id: string
  fullName?: string | null
  firstName?: string | null
  email?: string | null
  phoneNumber?: string | null
  profilePhotoUrl?: string | null
  profileImage?: string | null
  role?: string | null
  dateOfBirth?: string | null
  genderId?: string | null
  gender?: string | null
  academicStageId?: string | null
  academicStage?: string | null
  gradeId?: string | null
  grade?: string | null
  educationSystemId?: string | null
  educationSystem?: string | null
  level?: string | null
  studentCode?: string | null
  isActive: boolean
  createdAt?: string | null
}

export interface UpdateMobileStudentProfilePayload {
  fullName?: string | null
  email?: string | null
  phoneNumber?: string | null
  dateOfBirth?: string | null
  genderId?: string | null
  academicStageId?: string | null
  gradeId?: string | null
  educationSystemId?: string | null
  level?: string | null
}

export interface ChangeMobileStudentPasswordPayload {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}

export async function getMobileStudentMe(): Promise<MobileStudentMeResponse> {
  const res = await clientAxios.get("/mobile/student/me")
  return unwrap<MobileStudentMeResponse>(res)
}

export async function updateMobileStudentProfile(
  payload: UpdateMobileStudentProfilePayload
): Promise<MobileStudentMeResponse> {
  const res = await clientAxios.put("/mobile/student/me", payload)
  return unwrap<MobileStudentMeResponse>(res)
}

export async function changeMobileStudentPassword(
  payload: ChangeMobileStudentPasswordPayload
): Promise<void> {
  await clientAxios.post("/mobile/student/me/change-password", payload)
}

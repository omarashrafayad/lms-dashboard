import clientAxios from "@/lib/axios/clientAxios"

const unwrap = <T>(res: { data: any }): T => {
  return (res.data?.data ?? res.data) as T
}

export interface MobileTeacherMeResponse {
  id: string
  fullName?: string | null
  firstName?: string | null
  email?: string | null
  phoneNumber?: string | null
  profilePhotoUrl?: string | null
  role?: string | null
  genderId?: string | null
  gender?: string | null
  dateOfBirth?: string | null
  academicStageId?: string | null
  academicStage?: string | null
  educationSystemId?: string | null
  educationSystem?: string | null
  subject?: string | null
  subjects?: string[] | null
  qualifications?: string | null
  yearsOfExperience?: number | null
  bio?: string | null
  history?: string | null
  isActive: boolean
  isAvailable?: boolean | null
  createdAt?: string | null
}

export interface UpdateMobileTeacherProfilePayload {
  fullName?: string | null
  email?: string | null
  phoneNumber?: string | null
  dateOfBirth?: string | null
  genderId?: string | null
  qualifications?: string | null
  yearsOfExperience?: number | null
  bio?: string | null
  history?: string | null
  isAvailable?: boolean | null
}

export interface ChangeMobileTeacherPasswordPayload {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}

export async function getMobileTeacherMe(): Promise<MobileTeacherMeResponse> {
  const res = await clientAxios.get("/mobile/teacher/me")
  return unwrap<MobileTeacherMeResponse>(res)
}

export async function updateMobileTeacherProfile(
  payload: UpdateMobileTeacherProfilePayload
): Promise<MobileTeacherMeResponse> {
  const res = await clientAxios.put("/mobile/teacher/me", payload)
  return unwrap<MobileTeacherMeResponse>(res)
}

export async function changeMobileTeacherPassword(
  payload: ChangeMobileTeacherPasswordPayload
): Promise<void> {
  await clientAxios.post("/mobile/teacher/me/change-password", payload)
}

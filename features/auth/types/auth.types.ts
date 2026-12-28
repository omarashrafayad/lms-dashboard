import { AxiosResponse } from "axios";

export type RoleType =
  | "admin"
  | "teacher"
  | "student"
  | "instructor"
  | "Instructor"
  | "parent"
  | "Parent"
  | string;

export type RegisterRoleOption = "student" | "teacher" | "parent";
export type AuthMode = "login" | "register";

export const isInstructorRole = (role?: string | null): boolean => {
  if (!role) return false;
  const r = role.toLowerCase().trim();
  return r === "instructor" || r === "teacher";
};

export const isStudentRole = (role?: string | null): boolean => {
  if (!role) return false;
  const r = role.toLowerCase().trim();
  return r === "student";
};

export const isParentRole = (role?: string | null): boolean => {
  if (!role) return false;
  const r = role.toLowerCase().trim();
  return r === "parent" || r === "guardian";
};

export interface User {
  id?: string;
  _id?: string;
  fullName: string;
  email: string;
  active: boolean;
  phone: string;
  profileImg: string;
  createdAt: string;
  roles: string[];
  role?: RoleType;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface AuthActionResult<T = AuthResponse> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  response?: AxiosResponse;
}

export interface PublicRefOption {
  id: string;
  name: string;
  academicStageId?: string | null;
}

export interface PublicAuthReferenceData {
  genders: PublicRefOption[];
  academicStages: PublicRefOption[];
  educationSystems: PublicRefOption[];
  subjects: PublicRefOption[];
}

export interface RegisterStudentActionPayload {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  academicStageId: string;
  gradeId: string;
  dateOfBirth: string;
  educationSystemId: string;
  genderId: string;
}

export interface VerifiedChildInfo {
  studentId: string;
  studentCode?: string | null;
  fullName?: string | null;
  email?: string | null;
  dateOfBirth?: string | null;
  academicStage?: string | null;
  grade?: string | null;
  educationSystem?: string | null;
}

export interface RegisterParentExistingChildrenPayload {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  children: {
    studentIdentifier: string;
  }[];
}

export interface NewChildRegistrationPayload {
  fullName: string;
  dateOfBirth: string;
  academicStageId: string;
  gradeId: string;
  educationSystemId: string;
  loginIdentifier: string;
  password: string;
  genderId: string;
}

export interface RegisterParentNewChildrenPayload {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  children: NewChildRegistrationPayload[];
}

export type GradeStatus = "Excellent" | "Very Good" | "Good" | "Needs Focus"

export type ExamScheduleStatus = "Upcoming" | "Scheduled" | "Tomorrow" | "Today"

export type PaymentStatus = "Paid" | "Partially Paid" | "Pending" | "Overdue"

export interface ParentProfileData {
  id: string
  fullName: string
  email: string
  phone: string
  avatar: string
  address: string
  relationship: string
  joinedDate: string
}

export interface ChildSubjectGrade {
  id: string
  subjectName: string
  teacherName: string
  grade: number
  maxGrade: number
  status: GradeStatus
  lastUpdated: string
  trend: number // e.g., +4 or -2
}

export interface ParentChild {
  id: string
  fullName: string
  firstName: string
  studentId: string
  educationStage: string
  grade: string
  educationSystem: string
  profilePhotoUrl: string
  overallAverage: number
  subjectCount: number
  attendanceRate: number
  classRank: string
  academicYear: string
  subjects: ChildSubjectGrade[]
  monthlyPerformance: {
    month: string
    average: number
  }[]
}

export interface ParentUpcomingExam {
  id: string
  childId: string
  examName: string
  subjectName: string
  date: string
  time: string
  durationMinutes: number
  totalMarks: number
  status: ExamScheduleStatus
  locationOrPlatform: string
}

export interface ParentExamResult {
  id: string
  childId: string
  examName: string
  subjectName: string
  obtainedGrade: number
  totalGrade: number
  percentage: number
  date: string
  classAverage: number
  durationMinutes: number
  teacherName: string
  teacherRemarks: string
  status: "Passed" | "Distinction" | "Needs Improvement"
  sections: {
    title: string
    obtained: number
    total: number
  }[]
}

export interface ParentFinancialOverview {
  totalFees: number
  totalPaid: number
  remainingBalance: number
  paymentStatus: PaymentStatus
  currency: string
  nextDueDate: string
  academicYear: string
}

export interface ParentPayment {
  id: string
  date: string
  amount: number
  method: "Credit Card" | "Bank Transfer" | "Fawry" | "InstaPay"
  reference: string
  status: "Completed" | "Processing" | "Failed"
  invoiceNumber: string
  childName: string
}

export interface ParentInvoiceItem {
  description: string
  childName: string
  amount: number
}

export interface ParentInvoice {
  id: string
  invoiceNumber: string
  issueDate: string
  dueDate: string
  amount: number
  discount: number
  status: "Paid" | "Pending" | "Overdue"
  childId: string
  childName: string
  paymentMethod?: string
  paymentReference?: string
  paidDate?: string
  notes?: string
  items: ParentInvoiceItem[]
}

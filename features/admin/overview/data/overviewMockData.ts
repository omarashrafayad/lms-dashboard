export type OverviewTimeframe = "today" | "week" | "month" | "term"

export interface TimeframeOption {
  id: OverviewTimeframe
  label: string
  periodSubtitle: string
}

export const TIMEFRAME_OPTIONS: TimeframeOption[] = [
  { id: "today", label: "Today", periodSubtitle: "vs yesterday" },
  { id: "week", label: "This Week", periodSubtitle: "vs last week" },
  { id: "month", label: "This Month", periodSubtitle: "vs last month" },
  { id: "term", label: "This Term", periodSubtitle: "vs previous term" },
]

export interface OverviewKpiItem {
  id: string
  title: string
  value: string
  change: string
  isPositive: boolean
  sublabel: string
  href: string
  accent: "navy" | "orange" | "teal"
  sparkline: number[]
}

export interface RevenueSeriesPoint {
  label: string
  revenue: number
  payouts: number
  enrollments: number
  parents: number
}

export interface PlanMixSlice {
  id: string
  name: string
  subscribers: number
  revenueEgp: number
  percentage: number
  color: string
  badgeBg: string
}

export interface SessionDayPoint {
  day: string
  completed: number
  scheduled: number
  privateOneOnOne: number
  groupLive: number
  attendanceRate: number
  avgRating: number
}

export interface EducationSystemPoint {
  id: string
  name: string
  students: number
  percentage: number
  stages: string
  color: string
}

export interface SubjectExamPoint {
  subject: string
  shortLabel: string
  passRate: number
  avgScore: number
  attempts: number
}

export const KPI_BY_TIMEFRAME: Record<OverviewTimeframe, OverviewKpiItem[]> = {
  today: [
    {
      id: "students",
      title: "Enrolled Students",
      value: "12,480",
      change: "+48 today",
      isPositive: true,
      sublabel: "91.4% active accounts",
      href: "/student/student_list",
      accent: "navy",
      sparkline: [32, 38, 35, 44, 41, 49, 48],
    },
    {
      id: "teachers",
      title: "Verified Faculty",
      value: "186",
      change: "142 online",
      isPositive: true,
      sublabel: "4.9★ avg session rating",
      href: "/teacher/teacher_list",
      accent: "orange",
      sparkline: [120, 128, 134, 131, 139, 140, 142],
    },
    {
      id: "parents",
      title: "Linked Parents",
      value: "7,940",
      change: "+31 today",
      isPositive: true,
      sublabel: "1.57 avg children / family",
      href: "/parent/parent_list",
      accent: "teal",
      sparkline: [18, 22, 25, 24, 29, 28, 31],
    },
    {
      id: "revenue",
      title: "Collected Revenue",
      value: "28,450 EGP",
      change: "+12.4%",
      isPositive: true,
      sublabel: "34 invoices settled today",
      href: "/subscriptions",
      accent: "orange",
      sparkline: [19, 22, 20, 26, 24, 27, 28.4],
    },
    {
      id: "sessions",
      title: "LiveKit Sessions",
      value: "84",
      change: "12 Live Now",
      isPositive: true,
      sublabel: "96.2% live attendance rate",
      href: "/sessions",
      accent: "navy",
      sparkline: [52, 60, 66, 71, 74, 79, 84],
    },
    {
      id: "exams",
      title: "Courses & Exams",
      value: "64 / 148",
      change: "89.4% Pass",
      isPositive: true,
      sublabel: "412 exam attempts today",
      href: "/academic/exams",
      accent: "teal",
      sparkline: [84, 86, 85, 88, 87, 89, 89.4],
    },
  ],
  week: [
    {
      id: "students",
      title: "Enrolled Students",
      value: "12,480",
      change: "+294",
      isPositive: true,
      sublabel: "91.4% active across 12 grades",
      href: "/student/student_list",
      accent: "navy",
      sparkline: [210, 235, 228, 255, 270, 282, 294],
    },
    {
      id: "teachers",
      title: "Verified Faculty",
      value: "186",
      change: "+6 new",
      isPositive: true,
      sublabel: "142 available for booking",
      href: "/teacher/teacher_list",
      accent: "orange",
      sparkline: [174, 176, 178, 180, 182, 184, 186],
    },
    {
      id: "parents",
      title: "Linked Parents",
      value: "7,940",
      change: "+184",
      isPositive: true,
      sublabel: "86% weekly portal activity",
      href: "/parent/parent_list",
      accent: "teal",
      sparkline: [130, 145, 152, 160, 171, 179, 184],
    },
    {
      id: "revenue",
      title: "Collected Revenue",
      value: "146,800 EGP",
      change: "+15.8%",
      isPositive: true,
      sublabel: "94.6% invoice collection rate",
      href: "/subscriptions",
      accent: "orange",
      sparkline: [98, 110, 118, 124, 131, 140, 146.8],
    },
    {
      id: "sessions",
      title: "LiveKit Sessions",
      value: "412",
      change: "+11.2%",
      isPositive: true,
      sublabel: "276 private • 136 group rooms",
      href: "/sessions",
      accent: "navy",
      sparkline: [320, 342, 360, 378, 390, 404, 412],
    },
    {
      id: "exams",
      title: "Courses & Exams",
      value: "64 / 148",
      change: "88.9% Pass",
      isPositive: true,
      sublabel: "2,640 graded exam attempts",
      href: "/academic/exams",
      accent: "teal",
      sparkline: [83, 84, 86, 85, 87, 88, 88.9],
    },
  ],
  month: [
    {
      id: "students",
      title: "Enrolled Students",
      value: "12,480",
      change: "+14.2%",
      isPositive: true,
      sublabel: "842 new students this month",
      href: "/student/student_list",
      accent: "navy",
      sparkline: [9800, 10250, 10720, 11180, 11640, 12050, 12480],
    },
    {
      id: "teachers",
      title: "Verified Faculty",
      value: "186",
      change: "+8.1%",
      isPositive: true,
      sublabel: "142 available • 94% active",
      href: "/teacher/teacher_list",
      accent: "orange",
      sparkline: [152, 158, 164, 169, 175, 181, 186],
    },
    {
      id: "parents",
      title: "Linked Parents",
      value: "7,940",
      change: "+9.8%",
      isPositive: true,
      sublabel: "1.57 avg children / guardian",
      href: "/parent/parent_list",
      accent: "teal",
      sparkline: [6520, 6780, 7010, 7260, 7490, 7710, 7940],
    },
    {
      id: "revenue",
      title: "Monthly Revenue",
      value: "486,200 EGP",
      change: "+18.6%",
      isPositive: true,
      sublabel: "94.2% collection • 18 coupons",
      href: "/subscriptions",
      accent: "orange",
      sparkline: [320, 348, 372, 395, 428, 456, 486.2],
    },
    {
      id: "sessions",
      title: "LiveKit Sessions",
      value: "1,648",
      change: "+16.4%",
      isPositive: true,
      sublabel: "95.4% avg attendance rate",
      href: "/sessions",
      accent: "navy",
      sparkline: [1180, 1260, 1340, 1410, 1490, 1570, 1648],
    },
    {
      id: "exams",
      title: "Courses & Exams",
      value: "64 / 148",
      change: "88.6% Pass",
      isPositive: true,
      sublabel: "9,820 exams auto-graded",
      href: "/academic/exams",
      accent: "teal",
      sparkline: [81, 83, 84, 85, 86.5, 87.8, 88.6],
    },
  ],
  term: [
    {
      id: "students",
      title: "Enrolled Students",
      value: "12,480",
      change: "+26.4%",
      isPositive: true,
      sublabel: "2,610 term registrations",
      href: "/student/student_list",
      accent: "navy",
      sparkline: [8400, 9100, 9850, 10600, 11320, 11940, 12480],
    },
    {
      id: "teachers",
      title: "Verified Faculty",
      value: "186",
      change: "+19.2%",
      isPositive: true,
      sublabel: "28 subjects • 4 stages covered",
      href: "/teacher/teacher_list",
      accent: "orange",
      sparkline: [138, 146, 154, 162, 170, 178, 186],
    },
    {
      id: "parents",
      title: "Linked Parents",
      value: "7,940",
      change: "+21.5%",
      isPositive: true,
      sublabel: "92% active billing adoption",
      href: "/parent/parent_list",
      accent: "teal",
      sparkline: [5800, 6180, 6540, 6910, 7250, 7610, 7940],
    },
    {
      id: "revenue",
      title: "Term Revenue",
      value: "1.94M EGP",
      change: "+24.1%",
      isPositive: true,
      sublabel: "64.8K EGP teacher dues pending",
      href: "/subscriptions",
      accent: "orange",
      sparkline: [1.18, 1.32, 1.45, 1.58, 1.71, 1.83, 1.94],
    },
    {
      id: "sessions",
      title: "LiveKit Sessions",
      value: "6,420",
      change: "+22.8%",
      isPositive: true,
      sublabel: "4.9★ satisfaction across rooms",
      href: "/sessions",
      accent: "navy",
      sparkline: [4200, 4650, 5020, 5410, 5780, 6120, 6420],
    },
    {
      id: "exams",
      title: "Courses & Exams",
      value: "64 / 148",
      change: "89.1% Pass",
      isPositive: true,
      sublabel: "38.4K submissions graded",
      href: "/academic/exams",
      accent: "teal",
      sparkline: [79, 82, 84, 86, 87, 88.2, 89.1],
    },
  ],
}

export const REVENUE_SERIES_BY_TIMEFRAME: Record<
  OverviewTimeframe,
  RevenueSeriesPoint[]
> = {
  today: [
    { label: "8 AM", revenue: 2400, payouts: 900, enrollments: 4, parents: 3 },
    { label: "10 AM", revenue: 5100, payouts: 1850, enrollments: 9, parents: 6 },
    { label: "12 PM", revenue: 8900, payouts: 3100, enrollments: 14, parents: 9 },
    { label: "2 PM", revenue: 14200, payouts: 4950, enrollments: 22, parents: 14 },
    { label: "4 PM", revenue: 19600, payouts: 6700, enrollments: 31, parents: 20 },
    { label: "6 PM", revenue: 24800, payouts: 8400, enrollments: 41, parents: 26 },
    { label: "8 PM", revenue: 28450, payouts: 9600, enrollments: 48, parents: 31 },
  ],
  week: [
    { label: "Sat", revenue: 24600, payouts: 8400, enrollments: 48, parents: 30 },
    { label: "Sun", revenue: 22100, payouts: 7800, enrollments: 42, parents: 27 },
    { label: "Mon", revenue: 19400, payouts: 6900, enrollments: 38, parents: 24 },
    { label: "Tue", revenue: 21800, payouts: 7500, enrollments: 44, parents: 28 },
    { label: "Wed", revenue: 20500, payouts: 7200, enrollments: 41, parents: 25 },
    { label: "Thu", revenue: 23900, payouts: 8100, enrollments: 49, parents: 31 },
    { label: "Fri", revenue: 14500, payouts: 5200, enrollments: 32, parents: 19 },
  ],
  month: [
    { label: "Jul", revenue: 298000, payouts: 112000, enrollments: 540, parents: 340 },
    { label: "Aug", revenue: 334000, payouts: 126000, enrollments: 615, parents: 390 },
    { label: "Sep", revenue: 382000, payouts: 141000, enrollments: 710, parents: 455 },
    { label: "Oct", revenue: 418000, payouts: 154000, enrollments: 748, parents: 482 },
    { label: "Nov", revenue: 449500, payouts: 168000, enrollments: 795, parents: 518 },
    { label: "Dec", revenue: 486200, payouts: 182400, enrollments: 842, parents: 554 },
  ],
  term: [
    { label: "W1–W2", revenue: 245000, payouts: 92000, enrollments: 410, parents: 265 },
    { label: "W3–W4", revenue: 290000, payouts: 108000, enrollments: 465, parents: 298 },
    { label: "W5–W6", revenue: 318000, payouts: 119000, enrollments: 492, parents: 312 },
    { label: "W7–W8", revenue: 342000, payouts: 127000, enrollments: 520, parents: 334 },
    { label: "W9–W10", revenue: 364000, payouts: 136000, enrollments: 558, parents: 361 },
    { label: "W11–W12", revenue: 381000, payouts: 142000, enrollments: 590, parents: 384 },
  ],
}

export const PLAN_MIX_DATA: PlanMixSlice[] = [
  {
    id: "standard",
    name: "Standard Scholar Plan",
    subscribers: 1482,
    revenueEgp: 184800,
    percentage: 38,
    color: "#243B53",
    badgeBg: "bg-[#243B53]/10 text-[#243B53]",
  },
  {
    id: "premium",
    name: "Premium All-Access",
    subscribers: 1126,
    revenueEgp: 141200,
    percentage: 29,
    color: "#F59E0B",
    badgeBg: "bg-amber-50 text-[#B45309]",
  },
  {
    id: "vip",
    name: "VIP 1-on-1 Tutoring",
    subscribers: 738,
    revenueEgp: 108600,
    percentage: 19,
    color: "#0D9488",
    badgeBg: "bg-teal-50 text-[#0F766E]",
  },
  {
    id: "starter",
    name: "Starter Subject Pass",
    subscribers: 544,
    revenueEgp: 51600,
    percentage: 14,
    color: "#FFB543",
    badgeBg: "bg-[#FFF4DE] text-[#D97706]",
  },
]

export const WEEKLY_SESSIONS_DATA: SessionDayPoint[] = [
  {
    day: "Sat",
    completed: 68,
    scheduled: 72,
    privateOneOnOne: 44,
    groupLive: 24,
    attendanceRate: 94.4,
    avgRating: 4.9,
  },
  {
    day: "Sun",
    completed: 58,
    scheduled: 62,
    privateOneOnOne: 36,
    groupLive: 22,
    attendanceRate: 93.5,
    avgRating: 4.8,
  },
  {
    day: "Mon",
    completed: 54,
    scheduled: 56,
    privateOneOnOne: 35,
    groupLive: 19,
    attendanceRate: 96.4,
    avgRating: 4.9,
  },
  {
    day: "Tue",
    completed: 62,
    scheduled: 65,
    privateOneOnOne: 41,
    groupLive: 21,
    attendanceRate: 95.4,
    avgRating: 4.9,
  },
  {
    day: "Wed",
    completed: 59,
    scheduled: 61,
    privateOneOnOne: 38,
    groupLive: 21,
    attendanceRate: 96.7,
    avgRating: 4.8,
  },
  {
    day: "Thu",
    completed: 71,
    scheduled: 74,
    privateOneOnOne: 47,
    groupLive: 24,
    attendanceRate: 95.9,
    avgRating: 5.0,
  },
  {
    day: "Fri",
    completed: 40,
    scheduled: 44,
    privateOneOnOne: 26,
    groupLive: 14,
    attendanceRate: 90.9,
    avgRating: 4.8,
  },
]

export const EDUCATION_SYSTEMS_DATA: EducationSystemPoint[] = [
  {
    id: "national",
    name: "National Curriculum",
    students: 6490,
    percentage: 52,
    stages: "Primary • Prep • Thanawiya Amma",
    color: "#243B53",
  },
  {
    id: "igcse",
    name: "British IGCSE",
    students: 3494,
    percentage: 28,
    stages: "Grades 7 – 12 • Cambridge & Edexcel",
    color: "#F59E0B",
  },
  {
    id: "american",
    name: "American Diploma",
    students: 1747,
    percentage: 14,
    stages: "SAT • EST • ACT Tracks",
    color: "#0D9488",
  },
  {
    id: "azhar",
    name: "Al-Azhar & Languages",
    students: 749,
    percentage: 6,
    stages: "Primary • Prep • Secondary",
    color: "#627D98",
  },
]

export const SUBJECT_EXAM_PERFORMANCE: SubjectExamPoint[] = [
  { subject: "Mathematics", shortLabel: "Math", passRate: 91, avgScore: 84, attempts: 2420 },
  { subject: "Physics", shortLabel: "Phys", passRate: 86, avgScore: 79, attempts: 1890 },
  { subject: "Chemistry", shortLabel: "Chem", passRate: 89, avgScore: 82, attempts: 1640 },
  { subject: "Biology", shortLabel: "Bio", passRate: 93, avgScore: 87, attempts: 1510 },
  { subject: "English", shortLabel: "Eng", passRate: 95, avgScore: 90, attempts: 1420 },
  { subject: "Computer Science", shortLabel: "CS", passRate: 92, avgScore: 88, attempts: 940 },
]

export interface LiveSessionFeedItem {
  id: string
  code: string
  title: string
  subject: string
  teacher: string
  audience: string
  type: "Private 1:1" | "Group Live"
  timeSlot: string
  status: "LIVE NOW" | "Starting Soon" | "Scheduled"
  participants: number
  paid: boolean
}

export const LIVE_SESSIONS_FEED: LiveSessionFeedItem[] = [
  {
    id: "s-10492",
    code: "#10492",
    title: "Calculus & Integration Revision",
    subject: "Mathematics",
    teacher: "Dr. Tarek El-Sayed",
    audience: "Grade 12 • Scientific",
    type: "Group Live",
    timeSlot: "04:00 PM – 05:30 PM",
    status: "LIVE NOW",
    participants: 34,
    paid: true,
  },
  {
    id: "s-10493",
    code: "#10493",
    title: "Electromagnetism Problem Solving",
    subject: "Physics",
    teacher: "Eng. Sara Mohamed",
    audience: "Youssef Adel",
    type: "Private 1:1",
    timeSlot: "04:30 PM – 05:30 PM",
    status: "LIVE NOW",
    participants: 2,
    paid: true,
  },
  {
    id: "s-10494",
    code: "#10494",
    title: "Organic Chemistry Mock Exam Prep",
    subject: "Chemistry",
    teacher: "Dr. Mona Abdelrahman",
    audience: "Grade 11 • IGCSE",
    type: "Group Live",
    timeSlot: "06:00 PM – 07:00 PM",
    status: "Starting Soon",
    participants: 28,
    paid: true,
  },
  {
    id: "s-10495",
    code: "#10495",
    title: "C# & Algorithms Fundamentals",
    subject: "Computer Science",
    teacher: "Eng. Karim Hassan",
    audience: "Salma Mansour",
    type: "Private 1:1",
    timeSlot: "07:30 PM – 08:30 PM",
    status: "Scheduled",
    participants: 2,
    paid: true,
  },
]

export interface MockStudentRow {
  id: string
  name: string
  code: string
  stage: string
  system: string
  plan: string
  status: "Active" | "Trial"
}

export const RECENT_STUDENTS_DATA: MockStudentRow[] = [
  {
    id: "st-1",
    name: "Ahmed Khaled Mansour",
    code: "STU-2026-41A0B3",
    stage: "Grade 11 • Secondary",
    system: "National",
    plan: "Premium All-Access",
    status: "Active",
  },
  {
    id: "st-2",
    name: "Salma Hossam El-Din",
    code: "STU-2026-88C2F1",
    stage: "Grade 9 • Prep",
    system: "IGCSE",
    plan: "VIP 1-on-1 Tutoring",
    status: "Active",
  },
  {
    id: "st-3",
    name: "Omar Ashraf Youssef",
    code: "STU-2026-19D7E4",
    stage: "Grade 12 • Secondary",
    system: "American",
    plan: "Standard Scholar",
    status: "Active",
  },
  {
    id: "st-4",
    name: "Mariam Tarek Nabil",
    code: "STU-2026-52B9A8",
    stage: "Grade 6 • Primary",
    system: "National",
    plan: "Starter Subject Pass",
    status: "Trial",
  },
]

export interface MockTeacherRow {
  id: string
  name: string
  subject: string
  stage: string
  rating: number
  sessionsWeek: number
  status: "Available" | "In Session"
}

export const TOP_TEACHERS_DATA: MockTeacherRow[] = [
  {
    id: "tc-1",
    name: "Dr. Tarek El-Sayed",
    subject: "Mathematics",
    stage: "Secondary • IGCSE",
    rating: 4.9,
    sessionsWeek: 24,
    status: "In Session",
  },
  {
    id: "tc-2",
    name: "Eng. Sara Mohamed",
    subject: "Physics",
    stage: "Secondary • National",
    rating: 4.9,
    sessionsWeek: 19,
    status: "Available",
  },
  {
    id: "tc-3",
    name: "Dr. Mona Abdelrahman",
    subject: "Chemistry",
    stage: "IGCSE • American",
    rating: 4.8,
    sessionsWeek: 17,
    status: "Available",
  },
  {
    id: "tc-4",
    name: "Eng. Karim Hassan",
    subject: "Computer Science",
    stage: "Prep • Secondary",
    rating: 5.0,
    sessionsWeek: 15,
    status: "Available",
  },
]

export interface MockTransactionRow {
  id: string
  invoiceNo: string
  payer: string
  plan: string
  method: string
  amountEgp: number
  status: "Paid" | "Pending"
  date: string
}

export const RECENT_TRANSACTIONS_DATA: MockTransactionRow[] = [
  {
    id: "tx-1",
    invoiceNo: "INV-2026-0842",
    payer: "Khaled Yehya (Parent)",
    plan: "Premium All-Access • Yearly",
    method: "InstaPay",
    amountEgp: 12000,
    status: "Paid",
    date: "14 mins ago",
  },
  {
    id: "tx-2",
    invoiceNo: "INV-2026-0841",
    payer: "Hossam El-Din (Parent)",
    plan: "VIP 1-on-1 Tutoring • Monthly",
    method: "Visa / Mastercard",
    amountEgp: 2400,
    status: "Paid",
    date: "42 mins ago",
  },
  {
    id: "tx-3",
    invoiceNo: "INV-2026-0840",
    payer: "Omar Ashraf (Student)",
    plan: "Standard Scholar Plan",
    method: "Vodafone Cash",
    amountEgp: 750,
    status: "Pending",
    date: "1 hr ago",
  },
  {
    id: "tx-4",
    invoiceNo: "INV-2026-0839",
    payer: "Nadia Mostafa (Parent)",
    plan: "Standard Scholar • Yearly",
    method: "Bank Transfer",
    amountEgp: 7200,
    status: "Paid",
    date: "2 hrs ago",
  },
]

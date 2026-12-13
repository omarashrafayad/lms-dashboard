export interface PublicInstructor {
  id: string
  name: string
  title: string
  subject: string
  educationSystems: string[]
  stages: string[]
  experienceYears: number
  rating: number
  reviewsCount: number
  studentsCount: number
  sessionsCompleted: number
  hourlyRateEgp: number
  avatar: string
  accentTone: "orange" | "navy" | "teal"
  shortBio: string
  fullBio: string
  qualifications: string[]
  availability: { day: string; slots: string[] }[]
  featuredCourseIds: string[]
}

export interface PublicCourse {
  id: string
  title: string
  subject: string
  stage: string
  grade: string
  educationSystem: string
  instructorId: string
  instructorName: string
  instructorTitle: string
  rating: number
  studentsEnrolled: number
  lessonsCount: number
  durationHours: number
  priceEgp: number
  originalPriceEgp?: number
  level: "Core Track" | "Exam Prep" | "Honors" | "Foundation"
  thumbnail: string
  accentTone: "orange" | "navy" | "teal"
  shortDescription: string
  fullDescription: string
  whatYouWillLearn: string[]
  curriculum: {
    unitTitle: string
    lessons: { title: string; duration: string; type: "video" | "quiz" | "pdf" }[]
  }[]
}

export const PUBLIC_INSTRUCTORS: PublicInstructor[] = [
  {
    id: "dr-tarek-elsayed",
    name: "Dr. Tarek El-Sayed",
    title: "Senior Mathematics Professor",
    subject: "Mathematics",
    educationSystems: ["National — Scientific", "IGCSE Extended"],
    stages: ["Secondary Stage", "Preparatory Stage"],
    experienceYears: 14,
    rating: 4.9,
    reviewsCount: 318,
    studentsCount: 2840,
    sessionsCompleted: 640,
    hourlyRateEgp: 350,
    avatar: "/landing-hero-2.jpg",
    accentTone: "orange",
    shortBio:
      "PhD in Applied Mathematics specializing in Calculus, Algebra, and high-scoring secondary exam strategies.",
    fullBio:
      "Dr. Tarek El-Sayed brings over 14 years of university and secondary teaching experience. Known for turning complex Calculus and Trigonometry proofs into intuitive visual frameworks, his students consistently rank in the top 5% across national and international exams.",
    qualifications: [
      "PhD in Applied Mathematics — Cairo University",
      "Certified IGCSE & A-Level Mathematics Examiner",
      "Author of 6 Secondary Problem-Solving Workbooks",
    ],
    availability: [
      { day: "Sunday", slots: ["04:00 PM", "06:30 PM", "08:00 PM"] },
      { day: "Tuesday", slots: ["05:00 PM", "07:00 PM"] },
      { day: "Thursday", slots: ["03:30 PM", "06:00 PM"] },
    ],
    featuredCourseIds: ["calc-derivatives-g11", "igcse-math-mastery"],
  },
  {
    id: "eng-karim-hassan",
    name: "Eng. Karim Hassan",
    title: "Lead Physics & Mechanics Instructor",
    subject: "Physics",
    educationSystems: ["National — Scientific", "American Diploma"],
    stages: ["Secondary Stage"],
    experienceYears: 11,
    rating: 4.9,
    reviewsCount: 264,
    studentsCount: 2190,
    sessionsCompleted: 510,
    hourlyRateEgp: 320,
    avatar: "/landing-hero.jpg",
    accentTone: "navy",
    shortBio:
      "Mechanical Engineer and Physics educator famous for visual simulations of Electromagnetism and Mechanics.",
    fullBio:
      "Eng. Karim Hassan combines real-world engineering insights with interactive LiveKit whiteboards to make Physics clear, practical, and unforgettable. Every lesson includes structured derivation sheets and timed past-paper drills.",
    qualifications: [
      "MSc in Mechanical Engineering — Ain Shams University",
      "11+ Years Teaching Thanawiya Amma & AP Physics",
      "Lead Creator of Visual Physics Lab Simulations",
    ],
    availability: [
      { day: "Monday", slots: ["04:30 PM", "07:00 PM"] },
      { day: "Wednesday", slots: ["05:00 PM", "08:00 PM"] },
      { day: "Saturday", slots: ["11:00 AM", "02:00 PM", "05:00 PM"] },
    ],
    featuredCourseIds: ["physics-electromagnetism-g11"],
  },
  {
    id: "dr-mona-abdelrahman",
    name: "Dr. Mona Abdelrahman",
    title: "Organic & Analytical Chemistry Specialist",
    subject: "Chemistry",
    educationSystems: ["National — Scientific", "IGCSE"],
    stages: ["Secondary Stage"],
    experienceYears: 12,
    rating: 4.8,
    reviewsCount: 221,
    studentsCount: 1950,
    sessionsCompleted: 475,
    hourlyRateEgp: 300,
    avatar: "/dina-farouk.jpg",
    accentTone: "teal",
    shortBio:
      "Transforms reaction mechanisms, stoichiometry, and organic pathways into structured memory maps.",
    fullBio:
      "Dr. Mona Abdelrahman has mentored thousands of medical-track secondary students to top marks in Chemistry. Her structured curriculum breaks every unit into bite-sized concept videos, summary flashcards, and weekly auto-graded quizzes.",
    qualifications: [
      "PhD in Organic Chemistry — Alexandria University",
      "Certified EdTech Curriculum Designer",
      "12 Years Secondary & Pre-Med Exam Coaching",
    ],
    availability: [
      { day: "Sunday", slots: ["05:00 PM", "07:30 PM"] },
      { day: "Wednesday", slots: ["04:00 PM", "06:30 PM"] },
      { day: "Friday", slots: ["02:00 PM", "04:30 PM"] },
    ],
    featuredCourseIds: ["organic-chemistry-complete"],
  },
  {
    id: "ms-sarah-adel",
    name: "Ms. Sarah Adel",
    title: "IGCSE English & Academic Writing Coach",
    subject: "English Language",
    educationSystems: ["IGCSE Track", "National — Languages"],
    stages: ["Preparatory Stage", "Secondary Stage"],
    experienceYears: 9,
    rating: 5.0,
    reviewsCount: 195,
    studentsCount: 1740,
    sessionsCompleted: 390,
    hourlyRateEgp: 280,
    avatar: "/landing-hero-3.jpg",
    accentTone: "orange",
    shortBio:
      "Cambridge-certified English educator focusing on analytical essays, reading mastery, and speaking fluency.",
    fullBio:
      "Ms. Sarah Adel delivers individualized line-by-line essay feedback and lively discussion workshops. Parents receive clear rubric progress updates after every writing assessment.",
    qualifications: [
      "CELTA & Cambridge IGCSE Certified Trainer",
      "BA Honors in English Literature",
      "9+ Years International School Curriculum Lead",
    ],
    availability: [
      { day: "Monday", slots: ["03:30 PM", "05:30 PM"] },
      { day: "Thursday", slots: ["04:00 PM", "06:30 PM"] },
      { day: "Saturday", slots: ["12:00 PM", "03:00 PM"] },
    ],
    featuredCourseIds: ["igcse-english-composition"],
  },
  {
    id: "eng-omar-sherif",
    name: "Eng. Omar Sherif",
    title: "Computer Science & Python Instructor",
    subject: "Computer Science",
    educationSystems: ["IGCSE Track", "National — Languages"],
    stages: ["Primary Stage", "Preparatory Stage", "Secondary Stage"],
    experienceYears: 8,
    rating: 4.9,
    reviewsCount: 162,
    studentsCount: 1520,
    sessionsCompleted: 340,
    hourlyRateEgp: 290,
    avatar: "/landing-hero-4.jpg",
    accentTone: "navy",
    shortBio:
      "Software engineer guiding students from ICT foundations to Python algorithms and IGCSE Computer Science.",
    fullBio:
      "Eng. Omar Sherif teaches students how to think like real software engineers through live coding walkthroughs, hands-on algorithm labs, and structured exam paper practice.",
    qualifications: [
      "BSc Computer Engineering — German University in Cairo",
      "Former Senior Software Engineer & Coding Mentor",
      "IGCSE Computer Science (0478) Specialist",
    ],
    availability: [
      { day: "Tuesday", slots: ["04:00 PM", "06:00 PM", "08:00 PM"] },
      { day: "Friday", slots: ["03:00 PM", "05:30 PM"] },
    ],
    featuredCourseIds: ["python-algorithms-igcse"],
  },
  {
    id: "dr-huda-nabil",
    name: "Dr. Huda Nabil",
    title: "Biology & Integrated Science Lead",
    subject: "Biology & Science",
    educationSystems: ["National — Scientific", "IGCSE Track"],
    stages: ["Preparatory Stage", "Secondary Stage"],
    experienceYears: 13,
    rating: 4.9,
    reviewsCount: 248,
    studentsCount: 2310,
    sessionsCompleted: 530,
    hourlyRateEgp: 310,
    avatar: "/dina-farouk.jpg",
    accentTone: "teal",
    shortBio:
      "Medical doctor and Biology educator simplifying human physiology, cell biology, and genetics with 3D diagrams.",
    fullBio:
      "Dr. Huda Nabil pairs clinical accuracy with engaging visual storytelling so students truly understand biological systems rather than rote memorizing definitions.",
    qualifications: [
      "MBBCh — Faculty of Medicine, Cairo University",
      "13+ Years Secondary Biology & IGCSE Science Lead",
      "Creator of Illustrated Genetics & Physiology Notes",
    ],
    availability: [
      { day: "Sunday", slots: ["03:30 PM", "06:00 PM"] },
      { day: "Tuesday", slots: ["05:30 PM", "07:30 PM"] },
      { day: "Thursday", slots: ["04:30 PM", "07:00 PM"] },
    ],
    featuredCourseIds: ["biology-cell-genetics"],
  },
]

export const PUBLIC_COURSES: PublicCourse[] = [
  {
    id: "calc-derivatives-g11",
    title: "Calculus, Limits & Derivatives Mastery",
    subject: "Mathematics",
    stage: "Secondary Stage",
    grade: "Grade 11 (2nd Secondary)",
    educationSystem: "National — Scientific Track",
    instructorId: "dr-tarek-elsayed",
    instructorName: "Dr. Tarek El-Sayed",
    instructorTitle: "Senior Mathematics Professor",
    rating: 4.9,
    studentsEnrolled: 1240,
    lessonsCount: 36,
    durationHours: 28,
    priceEgp: 1200,
    originalPriceEgp: 1500,
    level: "Core Track",
    thumbnail: "/landing-hero-4.jpg",
    accentTone: "orange",
    shortDescription:
      "Complete Term 1 & 2 Calculus roadmap with HD walkthroughs, downloadable formula sheets, and timed mock exams.",
    fullDescription:
      "Master every concept in Grade 11 Calculus from limits and continuity to chain rules, implicit differentiation, and real-world optimization problems. Includes auto-graded chapter quizzes and weekly live Q&A.",
    whatYouWillLearn: [
      "Evaluate algebraic & trigonometric limits with confidence",
      "Apply product, quotient, and chain differentiation rules fluently",
      "Solve tangent, normal, and rate-of-change exam problems",
      "Track readiness with 6 full timed mock assessments",
    ],
    curriculum: [
      {
        unitTitle: "Unit 1 — Limits & Continuity Foundations",
        lessons: [
          { title: "Graphical & Numerical Limits", duration: "28 mins", type: "video" },
          { title: "Algebraic Limit Techniques & Factoring", duration: "34 mins", type: "video" },
          { title: "Continuity Summary Sheet (PDF)", duration: "12 pages", type: "pdf" },
          { title: "Unit 1 Timed Checkpoint Quiz", duration: "20 mins", type: "quiz" },
        ],
      },
      {
        unitTitle: "Unit 2 — Differentiation Rules & Proofs",
        lessons: [
          { title: "First Principles & Power Rule", duration: "31 mins", type: "video" },
          { title: "Chain Rule & Composite Functions", duration: "36 mins", type: "video" },
          { title: "Unit 2 Problem Bank (PDF)", duration: "18 pages", type: "pdf" },
          { title: "Midterm Calculus Assessment", duration: "45 mins", type: "quiz" },
        ],
      },
    ],
  },
  {
    id: "physics-electromagnetism-g11",
    title: "Mechanics, Waves & Electromagnetism",
    subject: "Physics",
    stage: "Secondary Stage",
    grade: "Grade 11 (2nd Secondary)",
    educationSystem: "National — Scientific Track",
    instructorId: "eng-karim-hassan",
    instructorName: "Eng. Karim Hassan",
    instructorTitle: "Lead Physics Instructor",
    rating: 4.9,
    studentsEnrolled: 980,
    lessonsCount: 32,
    durationHours: 24,
    priceEgp: 1100,
    originalPriceEgp: 1350,
    level: "Core Track",
    thumbnail: "/landing-hero.jpg",
    accentTone: "navy",
    shortDescription:
      "Visual physics lessons covering vectors, kinematics, electric fields, and circuits with interactive lab demos.",
    fullDescription:
      "Designed for scientific-track students who want deep conceptual clarity alongside rapid exam problem-solving techniques. Every unit includes worked past-paper solutions and parent progress tracking.",
    whatYouWillLearn: [
      "Decompose 2D force vectors and solve Newton's laws cleanly",
      "Analyze series/parallel circuits, Ohm's law, and magnetic flux",
      "Interpret motion & wave graphs accurately under exam timing",
      "Avoid the top 15 unit-conversion mistakes in Physics exams",
    ],
    curriculum: [
      {
        unitTitle: "Unit 1 — Kinematics & Force Dynamics",
        lessons: [
          { title: "Vector Decomposition Visual Lab", duration: "29 mins", type: "video" },
          { title: "Newton's Laws in Multi-Body Systems", duration: "38 mins", type: "video" },
          { title: "Mechanics Formula Handbook", duration: "15 pages", type: "pdf" },
          { title: "Mechanics Monthly Assessment", duration: "40 mins", type: "quiz" },
        ],
      },
      {
        unitTitle: "Unit 2 — Electricity & Magnetism",
        lessons: [
          { title: "Electric Fields & Potential Difference", duration: "33 mins", type: "video" },
          { title: "Electromagnetic Induction Walkthrough", duration: "35 mins", type: "video" },
          { title: "Electromagnetism Unit Exam", duration: "45 mins", type: "quiz" },
        ],
      },
    ],
  },
  {
    id: "organic-chemistry-complete",
    title: "Organic Chemistry & Bonding Blueprint",
    subject: "Chemistry",
    stage: "Secondary Stage",
    grade: "Grade 12 (3rd Secondary)",
    educationSystem: "National — Scientific Track",
    instructorId: "dr-mona-abdelrahman",
    instructorName: "Dr. Mona Abdelrahman",
    instructorTitle: "Chemistry Specialist",
    rating: 4.8,
    studentsEnrolled: 870,
    lessonsCount: 28,
    durationHours: 21,
    priceEgp: 1050,
    level: "Exam Prep",
    thumbnail: "/landing-hero-2.jpg",
    accentTone: "teal",
    shortDescription:
      "Complete reaction pathway maps, IUPAC naming rules, and high-yield exam drills for final secondary chemistry.",
    fullDescription:
      "Turn Organic Chemistry into your highest-scoring chapter. Follow Dr. Mona's signature reaction roadmaps, balanced equation sheets, and targeted MCQ exam banks.",
    whatYouWillLearn: [
      "Name hydrocarbons, alcohols, and esters using IUPAC rules",
      "Predict organic synthesis pathways in 3 steps or fewer",
      "Master redox balancing and volumetric titration calculations",
      "Practice with 300+ auto-graded exam-style questions",
    ],
    curriculum: [
      {
        unitTitle: "Unit 1 — Chemical Bonding & Molecular Shapes",
        lessons: [
          { title: "Ionic vs Covalent & Hybridization", duration: "30 mins", type: "video" },
          { title: "Bonding Diagram Workbook (PDF)", duration: "14 pages", type: "pdf" },
          { title: "Bonding Checkpoint Quiz", duration: "25 mins", type: "quiz" },
        ],
      },
      {
        unitTitle: "Unit 2 — Hydrocarbons & Reaction Maps",
        lessons: [
          { title: "Alkanes, Alkenes & Alkynes Reactions", duration: "41 mins", type: "video" },
          { title: "Master Organic Conversion Chart", duration: "8 pages", type: "pdf" },
          { title: "Full Organic Chemistry Mock Exam", duration: "60 mins", type: "quiz" },
        ],
      },
    ],
  },
  {
    id: "igcse-english-composition",
    title: "IGCSE Reading & Analytical Essay Mastery",
    subject: "English Language",
    stage: "Preparatory Stage",
    grade: "Grade 9 (3rd Preparatory)",
    educationSystem: "International — IGCSE Track",
    instructorId: "ms-sarah-adel",
    instructorName: "Ms. Sarah Adel",
    instructorTitle: "IGCSE English Coach",
    rating: 5.0,
    studentsEnrolled: 740,
    lessonsCount: 24,
    durationHours: 18,
    priceEgp: 950,
    originalPriceEgp: 1150,
    level: "Honors",
    thumbnail: "/landing-hero-3.jpg",
    accentTone: "orange",
    shortDescription:
      "Achieve A* in IGCSE English with structured essay templates, comprehension strategies, and graded feedback.",
    fullDescription:
      "Built specifically around Cambridge IGCSE marking rubrics. Students develop persuasive vocabulary, sharp text analysis skills, and timed composition confidence.",
    whatYouWillLearn: [
      "Structure high-scoring narrative and argumentative essays",
      "Extract implicit meanings in directed writing passages",
      "Upgrade academic vocabulary and sentence variety",
      "Receive detailed rubric remarks shared with parents",
    ],
    curriculum: [
      {
        unitTitle: "Unit 1 — Reading Comprehension & Summary",
        lessons: [
          { title: "Skimming, Scanning & Writer's Effect", duration: "26 mins", type: "video" },
          { title: "Annotated Past Paper Pack (PDF)", duration: "20 pages", type: "pdf" },
          { title: "Comprehension Timed Drill", duration: "30 mins", type: "quiz" },
        ],
      },
      {
        unitTitle: "Unit 2 — Persuasive & Analytical Essays",
        lessons: [
          { title: "Crafting High-Impact Introductions", duration: "24 mins", type: "video" },
          { title: "Essay Submission & Rubric Assessment", duration: "45 mins", type: "quiz" },
        ],
      },
    ],
  },
  {
    id: "python-algorithms-igcse",
    title: "Python Algorithms & IGCSE Computer Science",
    subject: "Computer Science",
    stage: "Preparatory Stage",
    grade: "Grade 9 (3rd Preparatory)",
    educationSystem: "International — IGCSE Track",
    instructorId: "eng-omar-sherif",
    instructorName: "Eng. Omar Sherif",
    instructorTitle: "Computer Science Instructor",
    rating: 4.9,
    studentsEnrolled: 690,
    lessonsCount: 30,
    durationHours: 22,
    priceEgp: 1150,
    level: "Honors",
    thumbnail: "/landing-hero-4.jpg",
    accentTone: "navy",
    shortDescription:
      "Hands-on Python coding, pseudocode flowcharts, logic gates, and IGCSE Paper 2 problem-solving drills.",
    fullDescription:
      "Master algorithmic thinking from scratch. Ideal for preparatory and secondary students aiming for top marks in Computer Science while building real programming fluency.",
    whatYouWillLearn: [
      "Write clean Python loops, functions, arrays, and file I/O",
      "Trace flowcharts, pseudocode tables, and Boolean logic gates",
      "Solve IGCSE Paper 2 15-mark scenario coding questions",
      "Build 4 guided mini-projects during the term",
    ],
    curriculum: [
      {
        unitTitle: "Unit 1 — Python Core & Control Flow",
        lessons: [
          { title: "Variables, Loops & Modular Functions", duration: "34 mins", type: "video" },
          { title: "Pseudocode Cheat Sheet (PDF)", duration: "10 pages", type: "pdf" },
          { title: "Logic & Trace Table Quiz", duration: "30 mins", type: "quiz" },
        ],
      },
      {
        unitTitle: "Unit 2 — Algorithms & Exam Scenarios",
        lessons: [
          { title: "Searching, Sorting & Validation", duration: "39 mins", type: "video" },
          { title: "Paper 2 Timed Simulation Exam", duration: "60 mins", type: "quiz" },
        ],
      },
    ],
  },
  {
    id: "biology-cell-genetics",
    title: "Cell Biology, Genetics & Human Physiology",
    subject: "Biology",
    stage: "Secondary Stage",
    grade: "Grade 11 (2nd Secondary)",
    educationSystem: "National — Scientific Track",
    instructorId: "dr-huda-nabil",
    instructorName: "Dr. Huda Nabil",
    instructorTitle: "Biology & Science Lead",
    rating: 4.9,
    studentsEnrolled: 830,
    lessonsCount: 26,
    durationHours: 20,
    priceEgp: 1000,
    level: "Foundation",
    thumbnail: "/landing-hero.jpg",
    accentTone: "teal",
    shortDescription:
      "Illustrated biology course covering cellular transport, DNA inheritance, and organ systems with diagram labs.",
    fullDescription:
      "Taught by Dr. Huda Nabil using high-clarity anatomical diagrams and structured revision cards so students master both conceptual questions and diagram labeling.",
    whatYouWillLearn: [
      "Understand osmosis, mitosis, and enzymatic pathways clearly",
      "Solve Punnett squares and Mendelian inheritance ratios",
      "Master high-yield physiological diagrams for final exams",
      "Test retention with chapter-end interactive quizzes",
    ],
    curriculum: [
      {
        unitTitle: "Unit 1 — Cell Ultra-Structure & Enzymes",
        lessons: [
          { title: "Eukaryotic Organelles Visual Tour", duration: "27 mins", type: "video" },
          { title: "Illustrated Biology Atlas (PDF)", duration: "22 pages", type: "pdf" },
          { title: "Cell Biology Assessment", duration: "30 mins", type: "quiz" },
        ],
      },
      {
        unitTitle: "Unit 2 — Genetics & Inheritance",
        lessons: [
          { title: "DNA Replication & Genetic Crosses", duration: "35 mins", type: "video" },
          { title: "Genetics Full Chapter Exam", duration: "45 mins", type: "quiz" },
        ],
      },
    ],
  },
]

export function getPublicInstructorById(id: string): PublicInstructor | undefined {
  return PUBLIC_INSTRUCTORS.find((inst) => inst.id === id)
}

export function getPublicCourseById(id: string): PublicCourse | undefined {
  return PUBLIC_COURSES.find((c) => c.id === id)
}

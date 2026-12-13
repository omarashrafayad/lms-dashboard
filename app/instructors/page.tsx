import type { Metadata } from "next"
import { PublicInstructorsDirectory } from "@/features/landing/components/PublicInstructorsDirectory"

export const metadata: Metadata = {
  title: "All Instructors | Innovation LMS",
  description:
    "Explore verified Innovation LMS instructors across National, IGCSE, and American curricula.",
}

export default function InstructorsPage() {
  return <PublicInstructorsDirectory />
}

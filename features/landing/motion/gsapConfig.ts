"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { CustomEase } from "gsap/CustomEase"
import { useGSAP } from "@gsap/react"

let registered = false

export function registerGsapPlugins() {
  if (typeof window === "undefined" || registered) return
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP)

  // Signature editorial easing curves
  CustomEase.create("editorialOut", "M0,0 C0.16,1 0.3,1 1,1")
  CustomEase.create("curtainSnap", "M0,0 C0.65,0 0.18,1 1,1")
  CustomEase.create("subtleOvershoot", "M0,0 C0.22,1.12 0.36,1 1,1")

  ScrollTrigger.config({
    ignoreMobileResize: true,
  })

  registered = true
}

export const EASE = {
  editorial: "editorialOut",
  curtain: "curtainSnap",
  snap: "subtleOvershoot",
  smooth: "power3.out",
  expo: "expo.out",
} as const

export const BREAKPOINTS = {
  desktop: "(min-width: 1024px)",
  mobile: "(max-width: 1023px)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
  finePointer: "(pointer: fine)",
} as const

export { gsap, ScrollTrigger, SplitText, CustomEase, useGSAP }

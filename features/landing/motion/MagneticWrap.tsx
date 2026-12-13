"use client"

import * as React from "react"
import { gsap, registerGsapPlugins } from "./gsapConfig"

interface MagneticWrapProps {
  children: React.ReactNode
  strength?: number
  className?: string
}

export function MagneticWrap({
  children,
  strength = 0.28,
  className = "inline-flex",
}: MagneticWrapProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    registerGsapPlugins()
    const el = wrapRef.current
    if (!el) return

    const isFinePointer = window.matchMedia("(pointer: fine)").matches
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (!isFinePointer || prefersReduced) return

    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" })
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" })

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const relX = e.clientX - (rect.left + rect.width / 2)
      const relY = e.clientY - (rect.top + rect.height / 2)
      xTo(relX * strength)
      yTo(relY * strength)
    }

    const onLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: "elastic.out(1, 0.55)",
      })
    }

    el.addEventListener("mousemove", onMove)
    el.addEventListener("mouseleave", onLeave)
    return () => {
      el.removeEventListener("mousemove", onMove)
      el.removeEventListener("mouseleave", onLeave)
    }
  }, [strength])

  return (
    <div ref={wrapRef} className={className}>
      {children}
    </div>
  )
}

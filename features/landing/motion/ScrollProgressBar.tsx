"use client"

import * as React from "react"
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  registerGsapPlugins,
} from "./gsapConfig"

export function ScrollProgressBar() {
  const barRef = React.useRef<HTMLDivElement>(null)

  useGSAP(() => {
    registerGsapPlugins()
    if (!barRef.current) return

    gsap.fromTo(
      barRef.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.15,
        },
      }
    )

    return () => {
      ScrollTrigger.getAll().forEach((st) => {
        if (st.vars.trigger === document.documentElement) st.kill()
      })
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-[60] h-[3px] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#243B53] via-[#FFB543] to-[#0D9488]"
      />
    </div>
  )
}

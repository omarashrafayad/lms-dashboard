"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Menu, X } from "lucide-react"
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  registerGsapPlugins,
  EASE,
} from "../motion/gsapConfig"
import { MagneticWrap } from "../motion/MagneticWrap"
import type { LandingConfig } from "../types/landing.types"

interface LandingNavbarProps {
  config?: LandingConfig | null
}

const NAV_LINKS = [
  { label: "Portals", href: "/#portals" },
  { label: "Instructors", href: "/#instructors" },
  { label: "Courses", href: "/#courses" },
  { label: "Features", href: "/#features" },
  { label: "Plans", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
]

export function LandingNavbar({ config }: LandingNavbarProps = {}) {
  const signInLabel = config?.signInText?.trim() || "Sign In"
  const headerRef = React.useRef<HTMLElement>(null)
  const drawerRef = React.useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  useGSAP(
    () => {
      registerGsapPlugins()

      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.04 })
        tl.fromTo(
          ".nav-brand",
          { y: -14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: EASE.editorial,
            clearProps: "opacity,transform",
          }
        )
          .fromTo(
            ".nav-link-item",
            { y: -10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.04,
              ease: EASE.editorial,
              clearProps: "opacity,transform",
            },
            "-=0.38"
          )
          .fromTo(
            ".nav-cta",
            { y: -10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.06,
              ease: EASE.editorial,
              clearProps: "opacity,transform",
            },
            "-=0.34"
          )
      })

      ScrollTrigger.create({
        start: 24,
        onEnter: () => setScrolled(true),
        onLeaveBack: () => setScrolled(false),
      })

      return () => mm.revert()
    },
    { scope: headerRef }
  )

  useGSAP(
    () => {
      if (!drawerRef.current) return
      if (mobileOpen) {
        gsap.fromTo(
          drawerRef.current,
          { opacity: 0, y: -14, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.35,
            ease: EASE.editorial,
            clearProps: "opacity,transform",
          }
        )
      }
    },
    { dependencies: [mobileOpen] }
  )

  React.useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [mobileOpen])

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,padding,box-shadow,border-color] duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-xl border-b border-[#243B53]/10 shadow-sm shadow-[#243B53]/[0.06] py-2.5"
          : "bg-[#FFF9EE]/85 backdrop-blur-md border-b border-[#FFB543]/25 py-3 sm:py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-4">
        {/* Brand Logo */}
        <Link href="/" className="nav-brand flex items-center gap-2.5 sm:gap-3 group min-w-0">
          <div className="size-9 sm:size-10 rounded-xl bg-white p-1.5 shadow-xs border border-[#FFB543]/50 flex items-center justify-center shrink-0 group-hover:border-[#243B53] transition-colors">
            <Image
              src="/INNOVATION LOGO.png"
              alt="Innovation LMS"
              width={36}
              height={36}
              priority
              className="h-full w-auto object-contain"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-extrabold text-sm sm:text-base text-[#243B53] tracking-tight leading-none truncate">
              Innovation LMS
            </span>
            <span className="hidden min-[380px]:block text-[10px] sm:text-[11px] font-semibold text-[#D97706] mt-0.5 truncate">
              Smart Education Ecosystem
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/85 border border-[#243B53]/12 p-1 rounded-2xl shadow-2xs">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nav-link-item relative px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#334E68] hover:text-[#243B53] hover:bg-[#FFF4DE] transition-colors whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions: Sign In + Orange Sign Up (both link to /login) */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <MagneticWrap strength={0.18}>
            <Link
              href="/login"
              className="nav-cta px-4 py-2.5 rounded-xl text-xs font-bold text-[#243B53] hover:bg-[#243B53]/8 transition-colors whitespace-nowrap"
            >
              {signInLabel}
            </Link>
          </MagneticWrap>
          <MagneticWrap strength={0.24}>
            <Link
              href="/register"
              className="nav-cta group inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] hover:brightness-105 text-white font-extrabold text-xs shadow-md shadow-[#FFB543]/35 transition-all whitespace-nowrap"
            >
              <span>Sign Up</span>
              <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </MagneticWrap>
        </div>

        {/* Mobile / Tablet Toggle */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <Link
            href="/register"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white font-extrabold text-xs shadow-sm whitespace-nowrap"
          >
            <span>Sign Up</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="size-10 rounded-xl flex items-center justify-center bg-[#243B53] text-[#FFB543] border border-[#243B53] shadow-xs cursor-pointer hover:bg-[#1D3145] transition-colors"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown */}
      {mobileOpen && (
        <div
          ref={drawerRef}
          className="lg:hidden mt-2.5 mx-4 p-4 rounded-2xl bg-white border border-[#243B53]/15 shadow-xl flex flex-col gap-1.5 max-h-[calc(100dvh-5.5rem)] overflow-y-auto"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#243B53] hover:bg-[#FFF4DE]"
            >
              {link.label}
            </Link>
          ))}
          <div className="h-px bg-[#243B53]/10 my-1.5" />
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center px-4 py-3 rounded-xl bg-[#F0F4F8] text-[#243B53] font-bold text-xs"
            >
              {signInLabel}
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-gradient-to-r from-[#FFB543] to-[#F59E0B] text-white font-extrabold text-xs shadow-sm"
            >
              <span>Sign Up</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

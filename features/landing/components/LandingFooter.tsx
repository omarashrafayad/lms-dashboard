"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { Mail, Phone, MapPin, Globe } from "lucide-react"
import type { LandingConfig } from "../types/landing.types"

const DEFAULT_SOCIAL_LINKS = [
  { platform: "facebook", url: "#facebook" },
  { platform: "instagram", url: "#instagram" },
  { platform: "youtube", url: "#youtube" },
  { platform: "linkedin", url: "#linkedin" },
  { platform: "x", url: "#x" },
]

function getSocialMeta(platform: string) {
  const key = platform.trim().toLowerCase()
  switch (key) {
    case "facebook":
      return {
        label: "Facebook",
        svg: (
          <svg
            viewBox="0 0 24 24"
            className="size-4 fill-current"
            aria-hidden="true"
          >
            <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
          </svg>
        ),
      }
    case "instagram":
      return {
        label: "Instagram",
        svg: (
          <svg
            viewBox="0 0 24 24"
            className="size-4 fill-none stroke-current"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
        ),
      }
    case "youtube":
      return {
        label: "YouTube",
        svg: (
          <svg
            viewBox="0 0 24 24"
            className="size-4 fill-current"
            aria-hidden="true"
          >
            <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
          </svg>
        ),
      }
    case "linkedin":
      return {
        label: "LinkedIn",
        svg: (
          <svg
            viewBox="0 0 24 24"
            className="size-4 fill-current"
            aria-hidden="true"
          >
            <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
          </svg>
        ),
      }
    case "x":
    case "twitter":
      return {
        label: "X",
        svg: (
          <svg
            viewBox="0 0 24 24"
            className="size-3.5 fill-current"
            aria-hidden="true"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        ),
      }
    default:
      return {
        label: platform,
        svg: <Globe className="size-4" aria-hidden="true" />,
      }
  }
}

interface LandingFooterProps {
  config?: LandingConfig | null
}

export function LandingFooter({ config }: LandingFooterProps = {}) {
  const footerDescription =
    config?.footerDescription?.trim() ||
    "Connecting Students, Instructors, Parents, and Administrators in one unified digital campus with LiveKit classrooms, structured curricula, and real-time analytics."
  const contactEmail =
    config?.contactEmail?.trim() || "support@innovation-lms.edu"
  const contactPhone = config?.contactPhone?.trim() || "+20 100 554 8899"
  const contactAddress =
    config?.contactAddress?.trim() || "New Cairo, Fifth Settlement, Egypt"

  const socialLinks =
    config?.socialLinks && config.socialLinks.length > 0
      ? config.socialLinks.filter((s) => Boolean(s.platform && s.url))
      : DEFAULT_SOCIAL_LINKS

  const mobileAppTitle =
    config?.mobileAppTitle?.trim() || "Get the Mobile App"
  const mobileAppDescription =
    config?.mobileAppDescription?.trim() ||
    "Attend live sessions, watch lessons offline, and receive instant parent exam & grade alerts on iOS and Android."
  const appStoreUrl = config?.appStoreUrl?.trim() || "#app-store"
  const googlePlayUrl = config?.googlePlayUrl?.trim() || "#google-play"
  const copyrightText =
    config?.copyrightText?.trim() ||
    `© ${new Date().getFullYear()} Innovation LMS. All rights reserved.`
  const signInText = config?.signInText?.trim() || "Sign In"

  const isExternal = (href: string) => /^https?:\/\//i.test(href)

  return (
    <footer className="landing-footer bg-[#F0F4F8] text-[#486581] border-t border-[#243B53]/12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Column 1: Brand + Social Media */}
          <div className="footer-reveal-item lg:col-span-4 flex flex-col gap-5">
            <Link href="/" className="flex items-center gap-3 self-start">
              <div className="size-10 rounded-xl bg-white p-1.5 border border-[#FFB543]/50 shadow-2xs flex items-center justify-center">
                <Image
                  src="/INNOVATION LOGO.png"
                  alt="Innovation LMS"
                  width={36}
                  height={36}
                  className="h-full w-auto object-contain"
                />
              </div>
              <div>
                <span className="text-base font-extrabold text-[#243B53] block leading-none">
                  Innovation LMS
                </span>
                <span className="text-[11px] font-semibold text-[#D97706]">
                  Smart Education Ecosystem
                </span>
              </div>
            </Link>

            <p className="text-xs text-[#486581] leading-relaxed max-w-sm">
              {footerDescription}
            </p>

            {/* Contact Snippets */}
            <div className="flex flex-col gap-2 text-xs text-[#486581]">
              <span className="flex items-center gap-2">
                <Mail className="size-3.5 text-[#F59E0B]" />
                {contactEmail}
              </span>
              <span className="flex items-center gap-2">
                <Phone className="size-3.5 text-[#0D9488]" />
                {contactPhone}
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="size-3.5 text-[#243B53]" />
                {contactAddress}
              </span>
            </div>

            {/* Social Media Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {socialLinks.map((social) => {
                const meta = getSocialMeta(social.platform)
                const ext = isExternal(social.url)
                return (
                  <a
                    key={`${social.platform}-${social.url}`}
                    href={social.url}
                    target={ext ? "_blank" : undefined}
                    rel={ext ? "noopener noreferrer" : undefined}
                    aria-label={meta.label}
                    title={meta.label}
                    className="size-9 rounded-xl bg-white border border-[#243B53]/12 text-[#243B53] hover:bg-[#243B53] hover:text-[#FFB543] hover:border-[#243B53] hover:-translate-y-0.5 flex items-center justify-center shadow-2xs transition-all duration-200"
                  >
                    {meta.svg}
                  </a>
                )
              })}
            </div>
          </div>

          {/* Column 2: Explore */}
          <div className="footer-reveal-item lg:col-span-2 flex flex-col gap-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#243B53]">
              Explore
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs font-semibold">
              <li>
                <Link
                  href="/instructors"
                  className="hover:text-[#D97706] transition-colors"
                >
                  All Instructors
                </Link>
              </li>
              <li>
                <Link
                  href="/explore/courses"
                  className="hover:text-[#D97706] transition-colors"
                >
                  All Courses
                </Link>
              </li>
              <li>
                <Link
                  href="/#portals"
                  className="hover:text-[#D97706] transition-colors"
                >
                  4 Role Portals
                </Link>
              </li>
              <li>
                <Link
                  href="/#features"
                  className="hover:text-[#D97706] transition-colors"
                >
                  Capabilities
                </Link>
              </li>
              <li>
                <Link
                  href="/#pricing"
                  className="hover:text-[#D97706] transition-colors"
                >
                  Pricing Plans
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Portals */}
          <div className="footer-reveal-item lg:col-span-2 flex flex-col gap-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#243B53]">
              Portals
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs font-semibold">
              <li>
                <Link
                  href="/login"
                  className="hover:text-[#D97706] transition-colors"
                >
                  Student Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-[#D97706] transition-colors"
                >
                  Instructor Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-[#D97706] transition-colors"
                >
                  Parent Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-[#D97706] transition-colors"
                >
                  Admin Workspace
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="hover:text-[#D97706] transition-colors"
                >
                  Help &amp; FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Mobile Apps (App Store & Google Play UI) */}
          <div className="footer-reveal-item lg:col-span-4 flex flex-col gap-4">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#243B53]">
              {mobileAppTitle}
            </h4>
            <p className="text-xs text-[#486581] leading-relaxed">
              {mobileAppDescription}
            </p>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 pt-1">
              {/* App Store Button */}
              <a
                href={appStoreUrl}
                target={isExternal(appStoreUrl) ? "_blank" : undefined}
                rel={
                  isExternal(appStoreUrl) ? "noopener noreferrer" : undefined
                }
                className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#243B53] hover:bg-[#1D3145] text-white border border-[#334E68] shadow-md shadow-[#243B53]/15 transition-all hover:-translate-y-0.5 flex-1"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-6 fill-current text-[#FFB543] shrink-0"
                  aria-hidden="true"
                >
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.09-.52 2.72-1.3z" />
                </svg>
                <div className="flex flex-col leading-tight text-left">
                  <span className="text-[10px] font-medium text-[#BCCCDC]">
                    Download on the
                  </span>
                  <span className="text-sm font-extrabold text-white tracking-tight">
                    App Store
                  </span>
                </div>
              </a>

              {/* Google Play Button */}
              <a
                href={googlePlayUrl}
                target={isExternal(googlePlayUrl) ? "_blank" : undefined}
                rel={
                  isExternal(googlePlayUrl) ? "noopener noreferrer" : undefined
                }
                className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-white hover:bg-[#FFF8EB] text-[#243B53] border border-[#243B53]/18 hover:border-[#FFB543] shadow-sm transition-all hover:-translate-y-0.5 flex-1"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-6 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#0D9488"
                    d="M3.609 1.814L13.792 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.34V3.154c0-.535.238-1.015.609-1.34z"
                  />
                  <path
                    fill="#FFB543"
                    d="M17.207 8.585L13.792 12l3.415 3.415 3.854-2.192c.785-.446.785-1.6 0-2.046l-3.854-2.592z"
                  />
                  <path
                    fill="#243B53"
                    d="M13.792 12L3.61 22.186c.42.368 1.035.468 1.6.146l11.997-6.917L13.792 12z"
                  />
                  <path
                    fill="#F59E0B"
                    d="M17.207 8.585L5.21 1.668c-.565-.322-1.18-.222-1.6.146L13.792 12l3.415-3.415z"
                  />
                </svg>
                <div className="flex flex-col leading-tight text-left">
                  <span className="text-[10px] font-semibold text-[#627D98]">
                    GET IT ON
                  </span>
                  <span className="text-sm font-extrabold text-[#243B53] tracking-tight">
                    Google Play
                  </span>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="footer-reveal-item mt-10 sm:mt-12 pt-6 border-t border-[#243B53]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#627D98] text-center sm:text-left">
          <p>{copyrightText}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 font-semibold">
            <Link
              href="/privacy-policy"
              className="hover:text-[#243B53] transition-colors"
            >
              Privacy Policy
            </Link>
            <a
              href="#terms"
              className="hover:text-[#243B53] transition-colors"
            >
              Terms of Service
            </a>
            <Link
              href="/login"
              className="text-[#D97706] font-bold hover:underline"
            >
              {signInText}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

"use client"

import * as React from "react"
import { Save, Loader2, Upload, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { getErrorMessage } from "@/components/shared/globalErrorMessage"
import {
  useLandingConfig,
  useSaveLandingConfig,
  useUploadLandingMedia,
} from "../hooks/useLandingCms"
import {
  LandingPageConfigDto,
  NavLinkDto,
  SocialLinkDto,
} from "../types/landingCms.types"
import {
  CmsLoadingState,
  FieldInput,
  FieldTextarea,
  StringListEditor,
} from "./CmsSharedUi"

export function ConfigSectionManager() {
  const { data: config, isLoading, isError } = useLandingConfig()
  const saveMutation = useSaveLandingConfig()
  const uploadMediaMutation = useUploadLandingMedia()

  const [subTab, setSubTab] = React.useState<
    "brand" | "hero" | "headings" | "footer"
  >("brand")
  const [form, setForm] = React.useState<LandingPageConfigDto>({})

  React.useEffect(() => {
    if (config) {
      setForm(config)
    }
  }, [config])

  const setField = <K extends keyof LandingPageConfigDto>(
    key: K,
    val: LandingPageConfigDto[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }))
  }

  const handleUploadImageField = async (
    field: "logoUrl" | "heroImageUrl",
    file?: File
  ) => {
    if (!file) return
    try {
      const res = await uploadMediaMutation.mutateAsync(file)
      const url = res?.url || res?.imageUrl || res?.path || ""
      if (url) {
        setField(field, url)
        toast.success("Media uploaded and linked!")
      } else {
        toast.success("Media uploaded.")
      }
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await saveMutation.mutateAsync({
        payload: form,
        isNew: isError || !config,
      })
      toast.success("Landing page configuration saved successfully!")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  if (isLoading) {
    return <CmsLoadingState label="Loading landing configuration..." />
  }

  const navLinks: NavLinkDto[] = form.navLinks ?? []
  const socialLinks: SocialLinkDto[] = form.socialLinks ?? []

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      {/* Sub-tabs + Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center p-1 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs self-start">
          {[
            { id: "brand", label: "Brand & Navbar" },
            { id: "hero", label: "Hero Section" },
            { id: "headings", label: "Section Headings & CTA" },
            { id: "footer", label: "Footer, Social & Apps" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                subTab === t.id
                  ? "bg-[#243B53] text-white"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-orange hover:brightness-105 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60 self-start sm:self-auto"
        >
          {saveMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          <span>Save Configuration</span>
        </button>
      </div>

      {/* Tab 1: Brand & Navbar */}
      {subTab === "brand" && (
        <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
          <h3 className="text-sm font-extrabold text-zinc-900">
            Brand Identity &amp; Navigation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldInput
              label="Brand Name"
              value={form.brandName || ""}
              onChange={(v) => setField("brandName", v)}
              placeholder="Innovation LMS"
            />
            <FieldInput
              label="Brand Subtitle"
              value={form.brandSubtitle || ""}
              onChange={(v) => setField("brandSubtitle", v)}
              placeholder="Smart Education Ecosystem"
            />
            <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-end">
              <div className="flex-1">
                <FieldInput
                  label="Logo URL / Media Path"
                  value={form.logoUrl || ""}
                  onChange={(v) => setField("logoUrl", v)}
                  placeholder="/INNOVATION LOGO.png"
                />
              </div>
              <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-brand-orange text-white text-xs font-bold cursor-pointer shrink-0">
                <Upload className="size-3.5" />
                <span>Upload Logo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleUploadImageField("logoUrl", e.target.files?.[0])
                  }
                />
              </label>
            </div>
            <FieldInput
              label="Sign In Text"
              value={form.signInText || ""}
              onChange={(v) => setField("signInText", v)}
              placeholder="Sign In"
            />
            <FieldInput
              label="Sign In URL"
              value={form.signInUrl || ""}
              onChange={(v) => setField("signInUrl", v)}
              placeholder="/login"
            />
            <FieldInput
              label="Sign Up Text"
              value={form.signUpText || ""}
              onChange={(v) => setField("signUpText", v)}
              placeholder="Sign Up"
            />
            <FieldInput
              label="Sign Up URL"
              value={form.signUpUrl || ""}
              onChange={(v) => setField("signUpUrl", v)}
              placeholder="/login"
            />
          </div>

          {/* Nav Links Editor */}
          <div className="pt-4 border-t border-zinc-100 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-700">
                Navbar Links
              </span>
              <button
                type="button"
                onClick={() =>
                  setField("navLinks", [...navLinks, { label: "", href: "" }])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold cursor-pointer"
              >
                <Plus className="size-3.5" />
                <span>Add Link</span>
              </button>
            </div>
            {navLinks.map((link, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={link.label || ""}
                  onChange={(e) => {
                    const next = [...navLinks]
                    next[idx] = { ...next[idx], label: e.target.value }
                    setField("navLinks", next)
                  }}
                  placeholder="Label (e.g. Portals)"
                  className="sm:col-span-5 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <input
                  type="text"
                  value={link.href || ""}
                  onChange={(e) => {
                    const next = [...navLinks]
                    next[idx] = { ...next[idx], href: e.target.value }
                    setField("navLinks", next)
                  }}
                  placeholder="Href (e.g. /#portals)"
                  className="sm:col-span-6 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      "navLinks",
                      navLinks.filter((_, i) => i !== idx)
                    )
                  }
                  className="sm:col-span-1 flex items-center justify-center p-2 rounded-xl text-rose-500 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Hero Section */}
      {subTab === "hero" && (
        <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
          <h3 className="text-sm font-extrabold text-zinc-900">
            Hero Copy, Image &amp; Floating Cards
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldInput
              label="Hero Eyebrow Badge"
              value={form.heroBadge || ""}
              onChange={(v) => setField("heroBadge", v)}
            />
            <FieldInput
              label="Hero Highlighted Text"
              value={form.heroHighlightedText || ""}
              onChange={(v) => setField("heroHighlightedText", v)}
            />
            <div className="md:col-span-2">
              <FieldInput
                label="Hero Main Title"
                value={form.heroTitle || ""}
                onChange={(v) => setField("heroTitle", v)}
              />
            </div>
            <div className="md:col-span-2">
              <FieldTextarea
                label="Hero Subtitle"
                value={form.heroSubtitle || ""}
                onChange={(v) => setField("heroSubtitle", v)}
              />
            </div>
            <FieldInput
              label="Primary CTA Text"
              value={form.heroPrimaryCtaText || ""}
              onChange={(v) => setField("heroPrimaryCtaText", v)}
            />
            <FieldInput
              label="Primary CTA URL"
              value={form.heroPrimaryCtaUrl || ""}
              onChange={(v) => setField("heroPrimaryCtaUrl", v)}
            />
            <FieldInput
              label="Secondary CTA Text"
              value={form.heroSecondaryCtaText || ""}
              onChange={(v) => setField("heroSecondaryCtaText", v)}
            />
            <FieldInput
              label="Secondary CTA URL"
              value={form.heroSecondaryCtaUrl || ""}
              onChange={(v) => setField("heroSecondaryCtaUrl", v)}
            />
            <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-end">
              <div className="flex-1">
                <FieldInput
                  label="Hero Image URL"
                  value={form.heroImageUrl || ""}
                  onChange={(v) => setField("heroImageUrl", v)}
                />
              </div>
              <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#243B53] hover:bg-brand-orange text-white text-xs font-bold cursor-pointer shrink-0">
                <Upload className="size-3.5" />
                <span>Upload Hero Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleUploadImageField("heroImageUrl", e.target.files?.[0])
                  }
                />
              </label>
            </div>
            <FieldInput
              label="Hero Card Top Pill"
              value={form.heroCardTopPill || ""}
              onChange={(v) => setField("heroCardTopPill", v)}
            />
            <FieldInput
              label="Floating Badge Title"
              value={form.heroCardFloatingBadgeTitle || ""}
              onChange={(v) => setField("heroCardFloatingBadgeTitle", v)}
            />
            <FieldInput
              label="Floating Badge Subtitle"
              value={form.heroCardFloatingBadgeSubtitle || ""}
              onChange={(v) => setField("heroCardFloatingBadgeSubtitle", v)}
            />
            <FieldInput
              label="Card Bottom Label"
              value={form.heroCardBottomLabel || ""}
              onChange={(v) => setField("heroCardBottomLabel", v)}
            />
            <FieldInput
              label="Card Bottom Metric Value"
              value={form.heroCardBottomMetricValue || ""}
              onChange={(v) => setField("heroCardBottomMetricValue", v)}
            />
            <FieldInput
              label="Card Bottom Metric Label"
              value={form.heroCardBottomMetricLabel || ""}
              onChange={(v) => setField("heroCardBottomMetricLabel", v)}
            />
          </div>

          <StringListEditor
            label="Hero Trust Bullets"
            items={form.heroBullets ?? []}
            onChange={(next) => setField("heroBullets", next)}
            placeholder="e.g. HD Live Classrooms"
          />
        </div>
      )}

      {/* Tab 3: Section Headings & Bottom CTA */}
      {subTab === "headings" && (
        <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
          <h3 className="text-sm font-extrabold text-zinc-900">
            Section Titles, Subtitles &amp; Bottom CTA
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldInput
              label="Ticker Heading"
              value={form.tickerHeading || ""}
              onChange={(v) => setField("tickerHeading", v)}
            />
            <FieldInput
              label="Portals Badge"
              value={form.portalsBadge || ""}
              onChange={(v) => setField("portalsBadge", v)}
            />
            <FieldInput
              label="Portals Title"
              value={form.portalsTitle || ""}
              onChange={(v) => setField("portalsTitle", v)}
            />
            <FieldInput
              label="Portals Subtitle"
              value={form.portalsSubtitle || ""}
              onChange={(v) => setField("portalsSubtitle", v)}
            />
            <FieldInput
              label="Instructors Badge"
              value={form.instructorsBadge || ""}
              onChange={(v) => setField("instructorsBadge", v)}
            />
            <FieldInput
              label="Instructors Title"
              value={form.instructorsTitle || ""}
              onChange={(v) => setField("instructorsTitle", v)}
            />
            <FieldInput
              label="Courses Badge"
              value={form.coursesBadge || ""}
              onChange={(v) => setField("coursesBadge", v)}
            />
            <FieldInput
              label="Courses Title"
              value={form.coursesTitle || ""}
              onChange={(v) => setField("coursesTitle", v)}
            />
            <FieldInput
              label="Capabilities Title"
              value={form.capabilitiesTitle || ""}
              onChange={(v) => setField("capabilitiesTitle", v)}
            />
            <FieldInput
              label="Workflow Title"
              value={form.workflowTitle || ""}
              onChange={(v) => setField("workflowTitle", v)}
            />
            <FieldInput
              label="Plans Title"
              value={form.plansTitle || ""}
              onChange={(v) => setField("plansTitle", v)}
            />
            <FieldInput
              label="Yearly Discount Label"
              value={form.plansYearlyDiscountLabel || ""}
              onChange={(v) => setField("plansYearlyDiscountLabel", v)}
            />
            <FieldInput
              label="FAQ Title"
              value={form.faqTitle || ""}
              onChange={(v) => setField("faqTitle", v)}
            />
            <FieldInput
              label="Bottom CTA Badge"
              value={form.bottomCtaBadge || ""}
              onChange={(v) => setField("bottomCtaBadge", v)}
            />
            <FieldInput
              label="Bottom CTA Title"
              value={form.bottomCtaTitle || ""}
              onChange={(v) => setField("bottomCtaTitle", v)}
            />
            <FieldInput
              label="Bottom CTA Button Text"
              value={form.bottomCtaButtonText || ""}
              onChange={(v) => setField("bottomCtaButtonText", v)}
            />
            <FieldInput
              label="Bottom CTA Button URL"
              value={form.bottomCtaButtonUrl || ""}
              onChange={(v) => setField("bottomCtaButtonUrl", v)}
            />
            <FieldInput
              label="Bottom CTA Subtitle"
              value={form.bottomCtaSubtitle || ""}
              onChange={(v) => setField("bottomCtaSubtitle", v)}
            />
          </div>
        </div>
      )}

      {/* Tab 4: Footer, Social & Mobile Apps */}
      {subTab === "footer" && (
        <div className="p-6 rounded-3xl bg-white border border-zinc-200/80 shadow-2xs flex flex-col gap-5">
          <h3 className="text-sm font-extrabold text-zinc-900">
            Footer Details, Social Media &amp; Store Links
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <FieldTextarea
                label="Footer Description"
                value={form.footerDescription || ""}
                onChange={(v) => setField("footerDescription", v)}
              />
            </div>
            <FieldInput
              label="Contact Email"
              value={form.contactEmail || ""}
              onChange={(v) => setField("contactEmail", v)}
            />
            <FieldInput
              label="Contact Phone"
              value={form.contactPhone || ""}
              onChange={(v) => setField("contactPhone", v)}
            />
            <FieldInput
              label="Contact Address"
              value={form.contactAddress || ""}
              onChange={(v) => setField("contactAddress", v)}
            />
            <FieldInput
              label="Copyright Text"
              value={form.copyrightText || ""}
              onChange={(v) => setField("copyrightText", v)}
            />
            <FieldInput
              label="Mobile App Section Title"
              value={form.mobileAppTitle || ""}
              onChange={(v) => setField("mobileAppTitle", v)}
            />
            <FieldInput
              label="Mobile App Description"
              value={form.mobileAppDescription || ""}
              onChange={(v) => setField("mobileAppDescription", v)}
            />
            <FieldInput
              label="App Store URL"
              value={form.appStoreUrl || ""}
              onChange={(v) => setField("appStoreUrl", v)}
              placeholder="https://apps.apple.com/..."
            />
            <FieldInput
              label="Google Play URL"
              value={form.googlePlayUrl || ""}
              onChange={(v) => setField("googlePlayUrl", v)}
              placeholder="https://play.google.com/..."
            />
          </div>

          {/* Social Links Editor */}
          <div className="pt-4 border-t border-zinc-100 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-700">
                Social Media Links
              </span>
              <button
                type="button"
                onClick={() =>
                  setField("socialLinks", [
                    ...socialLinks,
                    { platform: "", url: "" },
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold cursor-pointer"
              >
                <Plus className="size-3.5" />
                <span>Add Social Link</span>
              </button>
            </div>
            {socialLinks.map((soc, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={soc.platform || ""}
                  onChange={(e) => {
                    const next = [...socialLinks]
                    next[idx] = { ...next[idx], platform: e.target.value }
                    setField("socialLinks", next)
                  }}
                  placeholder="Platform (Facebook, Instagram, YouTube...)"
                  className="sm:col-span-4 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <input
                  type="text"
                  value={soc.url || ""}
                  onChange={(e) => {
                    const next = [...socialLinks]
                    next[idx] = { ...next[idx], url: e.target.value }
                    setField("socialLinks", next)
                  }}
                  placeholder="https://..."
                  className="sm:col-span-7 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      "socialLinks",
                      socialLinks.filter((_, i) => i !== idx)
                    )
                  }
                  className="sm:col-span-1 flex items-center justify-center p-2 rounded-xl text-rose-500 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  )
}

"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Control, FieldPath, FieldValues } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { cn } from "@/lib/utils"
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react"
import { useIsInsideAdminModal } from "./AdminModal"

export interface SelectOption {
  label: string
  value: string
  description?: string
  icon?: React.ReactNode
}

interface BaseUniSelectProps {
  label?: string
  placeholder?: string
  searchPlaceholder?: string
  options: SelectOption[]
  className?: string
  triggerClassName?: string
  labelClassName?: string
  disabled?: boolean
  required?: boolean
  helperText?: string
  isLoading?: boolean
  onChangeCallback?: (value: string) => void
  error?: string
  searchable?: boolean
  clearable?: boolean
  showBadge?: boolean
}

interface RhfUniSelectProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseUniSelectProps {
  control: Control<TFieldValues>
  name: FieldPath<TFieldValues>
  value?: never
  onValueChange?: never
}

interface ControlledUniSelectProps extends BaseUniSelectProps {
  control?: undefined
  name?: string
  value?: string
  onValueChange?: (value: string) => void
}

export type UniSelectProps<TFieldValues extends FieldValues = FieldValues> =
  | RhfUniSelectProps<TFieldValues>
  | ControlledUniSelectProps

function getInitials(label?: string): string {
  const cleaned = (label || "")
    .replace(/^[^a-zA-Z0-9\u0600-\u06FF]+/, "")
    .trim()
  if (!cleaned) return "—"
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

interface DropdownCoords {
  top: number
  left: number
  width: number
  placement: "bottom" | "top"
}

interface SelectTriggerBoxProps {
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
  value: string
  options: SelectOption[]
  placeholder: string
  searchPlaceholder: string
  disabled: boolean
  isLoading: boolean
  hasError: boolean
  searchable: boolean
  clearable: boolean
  showBadge: boolean
  triggerClassName?: string
  onSelect: (val: string) => void
}

const SelectDropdownControl = React.forwardRef<
  HTMLButtonElement,
  SelectTriggerBoxProps
>(function SelectDropdownControl(
  {
    id,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    value,
    options,
    placeholder,
    searchPlaceholder,
    disabled,
    isLoading,
    hasError,
    searchable,
    clearable,
    showBadge,
    triggerClassName,
    onSelect,
  },
  forwardedRef
) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [coords, setCoords] = React.useState<DropdownCoords | null>(null)

  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const popoverRef = React.useRef<HTMLDivElement | null>(null)
  const searchInputRef = React.useRef<HTMLInputElement | null>(null)
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([])

  const setRefs = React.useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node
      if (typeof forwardedRef === "function") {
        forwardedRef(node)
      } else if (forwardedRef) {
        forwardedRef.current = node
      }
    },
    [forwardedRef]
  )

  const selectedOption = React.useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  )

  const filteredOptions = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.description && opt.description.toLowerCase().includes(q))
    )
  }, [options, search])

  const updateCoords = React.useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const viewportH = window.innerHeight
    const viewportW = window.innerWidth
    const estimatedHeight = searchable ? 330 : 255
    const spaceBelow = viewportH - rect.bottom - 12
    const spaceAbove = rect.top - 12
    const placement: "bottom" | "top" =
      spaceBelow < estimatedHeight && spaceAbove > spaceBelow ? "top" : "bottom"

    const width = Math.max(rect.width, 220)
    const clampedLeft = Math.max(
      12,
      Math.min(rect.left, viewportW - width - 12)
    )

    setCoords({
      top: placement === "bottom" ? rect.bottom + 6 : rect.top - 6,
      left: clampedLeft,
      width,
      placement,
    })
  }, [searchable])

  React.useEffect(() => {
    if (!open) {
      setSearch("")
      return
    }

    updateCoords()

    const selectedIdx = filteredOptions.findIndex((o) => o.value === value)
    setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0)

    if (searchable) {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus({ preventScroll: true })
      })
    }

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return
      }
      setOpen(false)
    }

    const handleKeyCapture = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    const handleReposition = (e: Event) => {
      if (e.type === "scroll" && popoverRef.current?.contains(e.target as Node)) {
        return
      }
      updateCoords()
    }

    document.addEventListener("mousedown", handleOutsideClick)
    window.addEventListener("keydown", handleKeyCapture, true)
    window.addEventListener("resize", handleReposition)
    window.addEventListener("scroll", handleReposition, true)

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      window.removeEventListener("keydown", handleKeyCapture, true)
      window.removeEventListener("resize", handleReposition)
      window.removeEventListener("scroll", handleReposition, true)
    }
  }, [open, updateCoords, searchable]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleChoose = (val: string) => {
    onSelect(val)
    setOpen(false)
    triggerRef.current?.focus()
  }

  const handleListKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        if (!disabled && !isLoading) setOpen(true)
      }
      return
    }

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((prev) => {
        const next = Math.min(filteredOptions.length - 1, prev + 1)
        optionRefs.current[next]?.scrollIntoView({ block: "nearest" })
        return next
      })
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((prev) => {
        const next = Math.max(0, prev - 1)
        optionRefs.current[next]?.scrollIntoView({ block: "nearest" })
        return next
      })
    } else if (e.key === "Enter") {
      e.preventDefault()
      const chosen = filteredOptions[activeIndex]
      if (chosen) handleChoose(chosen.value)
    } else if (e.key === "Tab") {
      setOpen(false)
    }
  }

  const isDisabled = disabled || isLoading

  return (
    <>
      <button
        ref={setRefs}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        disabled={isDisabled}
        onClick={() => {
          if (!isDisabled) setOpen((prev) => !prev)
        }}
        onKeyDown={handleListKeyDown}
        className={cn(
          "w-full h-10 px-3.5 rounded-xl border bg-white flex items-center justify-between gap-2 text-xs transition-all cursor-pointer select-none text-left outline-none",
          open
            ? "border-[#F59E0B] ring-2 ring-[#F59E0B]/15"
            : hasError
            ? "border-rose-400 focus-visible:border-rose-500 focus-visible:ring-2 focus-visible:ring-rose-500/15"
            : "border-zinc-200 hover:border-[#243B53]/40 focus-visible:border-[#F59E0B] focus-visible:ring-2 focus-visible:ring-[#F59E0B]/15",
          isDisabled && "opacity-60 cursor-not-allowed bg-zinc-50 hover:border-zinc-200",
          triggerClassName
        )}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {isLoading ? (
            <div className="flex items-center gap-2 text-zinc-400">
              <Loader2 className="size-3.5 animate-spin text-[#F59E0B]" />
              <span>Loading...</span>
            </div>
          ) : selectedOption ? (
            <>
              {showBadge && (
                <span className="size-6 rounded-lg bg-[#243B53] text-[#FFB543] font-bold text-[10px] flex items-center justify-center shrink-0">
                  {selectedOption.icon ?? getInitials(selectedOption.label)}
                </span>
              )}
              <span className="font-semibold text-[#243B53] truncate">
                {selectedOption.label}
              </span>
            </>
          ) : (
            <span className="text-zinc-400 truncate">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {clearable && selectedOption && !isDisabled && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation()
                onSelect("")
              }}
              className="p-0.5 rounded-md text-zinc-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Clear selection"
            >
              <X className="size-3.5" />
            </span>
          )}
          <ChevronDown
            className={cn(
              "size-4 transition-transform duration-150",
              open ? "rotate-180 text-[#F59E0B]" : "text-zinc-400"
            )}
          />
        </div>
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            role="listbox"
            style={{
              position: "fixed",
              left: coords.left,
              width: coords.width,
              top: coords.placement === "bottom" ? coords.top : undefined,
              bottom:
                coords.placement === "top"
                  ? window.innerHeight - coords.top
                  : undefined,
            }}
            className="z-[95] bg-white border border-zinc-200/95 rounded-2xl shadow-[0_18px_42px_-12px_rgba(30,58,84,0.24)] overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          >
            {/* Search Input Header */}
            {searchable && (
              <div className="p-2.5 border-b border-zinc-100 bg-zinc-50/75">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-zinc-400 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value)
                      setActiveIndex(0)
                    }}
                    onKeyDown={handleListKeyDown}
                    placeholder={searchPlaceholder}
                    className="w-full h-9 pl-8 pr-8 rounded-xl border border-zinc-200 bg-white text-xs text-[#243B53] placeholder:text-zinc-400 focus:outline-none focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/15 transition-all"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("")
                        searchInputRef.current?.focus()
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-between px-1 pt-1.5 text-[10px] text-zinc-400">
                  <span>
                    {search.trim()
                      ? `Showing ${filteredOptions.length} matching options`
                      : `Showing ${filteredOptions.length} ${
                          filteredOptions.length === 1 ? "option" : "options"
                        }`}
                  </span>
                  <span>{options.length} total</span>
                </div>
              </div>
            )}

            {/* Options List */}
            <div className="max-h-60 overflow-y-auto p-1.5 divide-y divide-zinc-50">
              {filteredOptions.length === 0 ? (
                <div className="py-7 text-center text-xs text-zinc-400 px-3">
                  {search.trim()
                    ? `No results found for "${search}"`
                    : "No options available."}
                </div>
              ) : (
                filteredOptions.map((option, idx) => {
                  const isSelected = option.value === value
                  const isHighlighted = idx === activeIndex
                  return (
                    <button
                      key={`${option.value}-${idx}`}
                      ref={(el) => {
                        optionRefs.current[idx] = el
                      }}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleChoose(option.value)}
                      className={cn(
                        "w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer",
                        isSelected
                          ? "bg-amber-50/85 text-[#243B53]"
                          : isHighlighted
                          ? "bg-zinc-50 text-[#243B53]"
                          : "hover:bg-zinc-50 text-zinc-800"
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {showBadge && (
                          <div
                            className={cn(
                              "size-7 rounded-lg font-bold text-[10px] flex items-center justify-center shrink-0 transition-colors",
                              isSelected
                                ? "bg-[#243B53] text-[#FFB543]"
                                : "bg-[#243B53]/10 text-[#243B53]"
                            )}
                          >
                            {option.icon ?? getInitials(option.label)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#243B53] block truncate">
                            {option.label}
                          </span>
                          {option.description && (
                            <span className="text-[10px] text-zinc-400 block truncate">
                              {option.description}
                            </span>
                          )}
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="size-4 text-[#F59E0B] shrink-0" />
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  )
})

export function UniSelect<TFieldValues extends FieldValues = FieldValues>(
  props: UniSelectProps<TFieldValues>
) {
  const {
    label,
    placeholder = "Select an option...",
    searchPlaceholder = "Type to search options...",
    options,
    className,
    triggerClassName,
    labelClassName,
    disabled = false,
    required = false,
    helperText,
    isLoading = false,
    onChangeCallback,
    error,
    searchable = true,
    clearable = false,
    showBadge = true,
  } = props

  const isInsideModal = useIsInsideAdminModal()

  const defaultLabelClass = isInsideModal
    ? "text-xs font-semibold text-[#243B53] cursor-pointer"
    : "text-xs font-semibold text-[#243B53] cursor-pointer"

  // Mode 1: React Hook Form
  if (props.control && props.name) {
    const { control, name } = props
    return (
      <FormField
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <FormItem className={cn(className)}>
            {label && (
              <FormLabel className={cn(defaultLabelClass, labelClassName)}>
                {label}
                {required && <span className="text-rose-500 ml-0.5">*</span>}
              </FormLabel>
            )}
            <FormControl>
              <SelectDropdownControl
                value={field.value ?? ""}
                options={options}
                placeholder={placeholder}
                searchPlaceholder={searchPlaceholder}
                disabled={disabled}
                isLoading={isLoading}
                hasError={Boolean(fieldState.error)}
                searchable={searchable}
                clearable={clearable}
                showBadge={showBadge}
                triggerClassName={triggerClassName}
                onSelect={(selectedVal) => {
                  field.onChange(selectedVal)
                  onChangeCallback?.(selectedVal)
                }}
              />
            </FormControl>
            {helperText && (
              <p className="text-[11px] text-zinc-400">{helperText}</p>
            )}
            <FormMessage className="text-xs" />
          </FormItem>
        )}
      />
    )
  }

  // Mode 2: Standalone Controlled
  const { value = "", onValueChange } = props as ControlledUniSelectProps

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          className={cn(
            "inline-flex items-center",
            defaultLabelClass,
            labelClassName
          )}
        >
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      <SelectDropdownControl
        value={value}
        options={options}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        disabled={disabled}
        isLoading={isLoading}
        hasError={Boolean(error)}
        searchable={searchable}
        clearable={clearable}
        showBadge={showBadge}
        triggerClassName={triggerClassName}
        onSelect={(selectedVal) => {
          onValueChange?.(selectedVal)
          onChangeCallback?.(selectedVal)
        }}
      />
      {helperText && !error && (
        <p className="text-[11px] text-zinc-400">{helperText}</p>
      )}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  )
}

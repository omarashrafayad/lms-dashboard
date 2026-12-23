"use client"

import * as React from "react"
import { Control, FieldPath, FieldValues } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Eye, EyeOff } from "lucide-react"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form"
import { useIsInsideAdminModal } from "./AdminModal"

interface BaseUniInputProps {
  label?: string
  placeholder?: string
  type?: React.HTMLInputTypeAttribute
  className?: string
  inputClassName?: string
  labelClassName?: string
  disabled?: boolean
  required?: boolean
  helperText?: string
  autoComplete?: string
  readOnly?: boolean
  min?: string | number
  max?: string | number
  step?: string | number
  maxLength?: number
  autoFocus?: boolean
  id?: string
  multiline?: boolean
  rows?: number
  error?: string
  leftIcon?: React.ReactNode
}

interface RhfUniInputProps<TFieldValues extends FieldValues = FieldValues>
  extends BaseUniInputProps {
  control: Control<TFieldValues>
  name: FieldPath<TFieldValues>
  value?: never
  onChange?: never
  onValueChange?: never
}

interface ControlledUniInputProps extends BaseUniInputProps {
  control?: undefined
  name?: string
  value?: string | number
  onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>
  onValueChange?: (value: string) => void
  onBlur?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement>
}

export type UniInputProps<TFieldValues extends FieldValues = FieldValues> =
  | RhfUniInputProps<TFieldValues>
  | ControlledUniInputProps

export function UniInput<TFieldValues extends FieldValues = FieldValues>(
  props: UniInputProps<TFieldValues>
) {
  const {
    label,
    placeholder = "",
    type = "text",
    className,
    inputClassName,
    labelClassName,
    disabled = false,
    required = false,
    helperText,
    autoComplete,
    readOnly,
    min,
    max,
    step,
    maxLength,
    autoFocus,
    id,
    multiline = false,
    rows = 3,
    error,
    leftIcon,
  } = props

  const [showPassword, setShowPassword] = React.useState(false)
  const isInsideModal = useIsInsideAdminModal()
  const isPassword = type === "password" && !multiline

  const defaultLabelClass = isInsideModal
    ? "text-xs font-semibold text-[#243B53] cursor-pointer"
    : "text-base text-content-secondary font-medium cursor-pointer"

  const defaultInputClass = isInsideModal
    ? "h-10 text-xs rounded-xl border-zinc-200/90 px-3.5 shadow-none bg-white text-zinc-900 placeholder:text-zinc-400 transition-colors focus-visible:border-[#F59E0B] focus-visible:ring-[#FFB543]/25"
    : "h-12 rounded-xl border px-4 shadow-none bg-white transition-colors"

  const defaultTextareaClass = isInsideModal
    ? "w-full rounded-xl border border-zinc-200/90 bg-white px-3.5 py-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:border-[#F59E0B] focus:ring-2 focus:ring-[#FFB543]/20 disabled:opacity-50 resize-y"
    : "w-full rounded-xl border border-divider/50 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:border-primary disabled:opacity-50 resize-y"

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
              <div className="relative">
                {leftIcon && !multiline && (
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 flex items-center">
                    {leftIcon}
                  </span>
                )}
                {multiline ? (
                  <textarea
                    id={id}
                    rows={rows}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly={readOnly}
                    maxLength={maxLength}
                    autoFocus={autoFocus}
                    className={cn(
                      defaultTextareaClass,
                      fieldState.error
                        ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                        : "",
                      inputClassName
                    )}
                    {...field}
                    value={field.value ?? ""}
                  />
                ) : (
                  <Input
                    id={id}
                    type={isPassword && showPassword ? "text" : type}
                    placeholder={placeholder}
                    disabled={disabled}
                    autoComplete={autoComplete}
                    readOnly={readOnly}
                    min={min}
                    max={max}
                    step={step}
                    maxLength={maxLength}
                    autoFocus={autoFocus}
                    className={cn(
                      defaultInputClass,
                      fieldState.error
                        ? "border-destructive focus-visible:ring-destructive"
                        : isInsideModal
                        ? ""
                        : "border-divider/50 focus:border-primary",
                      leftIcon ? "pl-9" : "",
                      isPassword ? "pr-11" : "",
                      inputClassName
                    )}
                    {...field}
                  />
                )}
                {isPassword && (
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 px-3.5 flex items-center text-muted-foreground hover:text-primary transition-colors focus:outline-none cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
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
  const { value, onChange, onValueChange, onBlur, onKeyDown, name } =
    props as ControlledUniInputProps

  const handleChange: React.ChangeEventHandler<
    HTMLInputElement | HTMLTextAreaElement
  > = (e) => {
    onChange?.(e)
    onValueChange?.(e.target.value)
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          htmlFor={id}
          className={cn("inline-flex items-center", defaultLabelClass, labelClassName)}
        >
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {leftIcon && !multiline && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 flex items-center">
            {leftIcon}
          </span>
        )}
        {multiline ? (
          <textarea
            id={id}
            name={name}
            rows={rows}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            maxLength={maxLength}
            autoFocus={autoFocus}
            required={required}
            value={value ?? ""}
            onChange={handleChange}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            className={cn(
              defaultTextareaClass,
              error
                ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                : "",
              inputClassName
            )}
          />
        ) : (
          <Input
            id={id}
            name={name}
            type={isPassword && showPassword ? "text" : type}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete={autoComplete}
            readOnly={readOnly}
            min={min}
            max={max}
            step={step}
            maxLength={maxLength}
            autoFocus={autoFocus}
            required={required}
            value={value ?? ""}
            onChange={handleChange}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            className={cn(
              defaultInputClass,
              error
                ? "border-destructive focus-visible:ring-destructive"
                : isInsideModal
                ? ""
                : "border-divider/50 focus:border-primary",
              leftIcon ? "pl-9" : "",
              isPassword ? "pr-11" : "",
              inputClassName
            )}
          />
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-0 px-3.5 flex items-center text-muted-foreground hover:text-primary transition-colors focus:outline-none cursor-pointer"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
      {helperText && !error && (
        <p className="text-[11px] text-zinc-400">{helperText}</p>
      )}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  )
}

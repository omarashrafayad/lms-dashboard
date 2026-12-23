"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { UniInput } from "@/components/shared/UniInput"
import {
  AdminModal,
  ADMIN_MODAL_CANCEL_BTN,
  ADMIN_MODAL_PRIMARY_BTN,
} from "@/components/shared/AdminModal"
import { Database, Loader2 } from "lucide-react"

export interface ReferenceDataModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemToEdit?: { id: string; name: string; isActive?: boolean } | null
  entityName: string
  onSubmit: (data: { name: string; isActive: boolean }) => Promise<void> | void
  isSubmitting?: boolean
}

export function ReferenceDataModal({
  open,
  onOpenChange,
  itemToEdit,
  entityName,
  onSubmit,
  isSubmitting = false,
}: ReferenceDataModalProps) {
  const isEdit = !!itemToEdit
  const [name, setName] = React.useState("")
  const [isActive, setIsActive] = React.useState(true)
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    if (open) {
      if (itemToEdit) {
        setName(itemToEdit.name || "")
        setIsActive(itemToEdit.isActive ?? true)
      } else {
        setName("")
        setIsActive(true)
      }
      setError("")
    }
  }, [open, itemToEdit])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError(`${entityName} name is required`)
      return
    }
    setError("")
    await onSubmit({
      name: name.trim(),
      isActive,
    })
  }

  return (
    <AdminModal
      open={open}
      onClose={() => onOpenChange(false)}
      disableClose={isSubmitting}
      maxWidth="max-w-md"
      icon={<Database className="size-5" />}
      title={isEdit ? `Edit ${entityName}` : `Add New ${entityName}`}
      subtitle={
        isEdit
          ? `Update details and status for this ${entityName.toLowerCase()}.`
          : `Create a new ${entityName.toLowerCase()} record in the system.`
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
        <UniInput
          label={`${entityName} Name`}
          required
          autoFocus
          value={name}
          onValueChange={(v) => {
            setName(v)
            if (error) setError("")
          }}
          placeholder="e.g. Primary, Secondary..."
          error={error}
        />

        <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50/70 border border-zinc-200/80">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-[#243B53]">
              Active Status
            </span>
            <span className="text-[11px] text-zinc-500">
              {isActive
                ? "Record is active and available in forms"
                : "Record is hidden and inactive"}
            </span>
          </div>
          <Switch checked={isActive} onCheckedChange={setIsActive} />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 mt-1">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className={ADMIN_MODAL_CANCEL_BTN}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className={ADMIN_MODAL_PRIMARY_BTN}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : isEdit ? (
              "Save Changes"
            ) : (
              `Add ${entityName}`
            )}
          </Button>
        </div>
      </form>
    </AdminModal>
  )
}

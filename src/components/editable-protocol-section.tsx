"use client"

import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

export function EditableProtocolSection({
  title,
  titleClassName,
  sectionClassName = "rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10",
  editing,
  onEdit,
  onCancel,
  onSave,
  onRestore,
  children,
  editor,
}: {
  title: string
  titleClassName: string
  sectionClassName?: string
  editing: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: () => void
  onRestore: () => void
  children: ReactNode
  editor: ReactNode
}) {
  return (
    <section className={sectionClassName}>
      <div className="flex items-start justify-between gap-3">
        {titleClassName.includes("font-heading") ? (
          <h2 className={titleClassName}>{title}</h2>
        ) : (
          <p className={titleClassName}>{title}</p>
        )}
        <Button
          type="button"
          variant="outline"
          className="h-10 shrink-0 rounded-xl px-3 text-sm"
          onClick={editing ? onCancel : onEdit}
        >
          {editing ? "Cancel" : "Edit"}
        </Button>
      </div>
      {editing ? (
        <div className="mt-3 space-y-3">
          {editor}
          <div className="flex flex-wrap gap-2">
            <Button type="button" className="h-11 rounded-xl px-4" onClick={onSave}>
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-xl px-4"
              onClick={onRestore}
            >
              Restore original
            </Button>
          </div>
        </div>
      ) : (
        children
      )}
    </section>
  )
}

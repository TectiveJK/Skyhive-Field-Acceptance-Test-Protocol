"use client"

import { useRef, useState } from "react"
import { Camera, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { compressPhoto } from "@/lib/photos"
import type { TestPhoto } from "@/lib/types"

export function TestPhotos({
  photos,
  onChange,
}: {
  photos: TestPhoto[]
  onChange: (photos: TestPhoto[]) => boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function addPhoto(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      const dataUrl = await compressPhoto(file)
      const next: TestPhoto[] = [
        ...photos,
        {
          id: crypto.randomUUID(),
          dataUrl,
          capturedAt: new Date().toISOString(),
        },
      ]
      if (!onChange(next)) {
        setError("Photo was not saved. Free some space on this iPad and try again.")
      }
    } catch {
      setError("This photo could not be read. Use the camera, or a JPEG or PNG.")
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-semibold text-navy">Photos</h2>
        <span className="font-mono text-sm text-navy/60">{photos.length}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Photograph a serial plate, defect, SkyCommand screen, or landed pose.
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => void addPhoto(event.target.files?.[0])}
      />
      <Button
        type="button"
        className="mt-4 h-14 w-full rounded-2xl text-base"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        <Camera className="size-5" />
        {busy ? "Adding photo…" : "Upload photo"}
      </Button>
      {error ? <p className="mt-3 text-sm text-fail">{error}</p> : null}
      {photos.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-paper px-4 py-6 text-center text-sm text-muted-foreground">
          No photos on this test yet.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3">
          {photos.map((photo, index) => (
            <li
              key={photo.id}
              className="relative overflow-hidden rounded-2xl bg-paper ring-1 ring-navy/10"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.dataUrl}
                alt={`Test photo ${index + 1}`}
                className="aspect-[4/3] w-full object-cover"
              />
              <button
                type="button"
                className="absolute top-2 right-2 flex size-10 items-center justify-center rounded-full bg-white/90 text-fail shadow-sm"
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => onChange(photos.filter((item) => item.id !== photo.id))}
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

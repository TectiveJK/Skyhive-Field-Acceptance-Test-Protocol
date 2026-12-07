"use client"

import { useEffect, useRef, useState } from "react"
import { Camera, ImageUp, Trash2, X } from "lucide-react"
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
  const uploadRef = useRef<HTMLInputElement>(null)
  const captureRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cameraOpen, setCameraOpen] = useState(false)

  useEffect(() => {
    return () => stopStream()
  }, [])

  useEffect(() => {
    if (!cameraOpen) return
    const video = videoRef.current
    const stream = streamRef.current
    if (!video || !stream) return
    video.srcObject = stream
    void video.play().catch(() => {
      /* iPad may wait until Capture is tapped */
    })
  }, [cameraOpen])

  function stopStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
  }

  function closeCamera() {
    stopStream()
    setCameraOpen(false)
  }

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
        setError("Photo was not saved. Free some space on this app and try again.")
      }
    } catch {
      setError("This photo could not be read. Use the camera, or a JPEG or PNG.")
    } finally {
      setBusy(false)
      if (uploadRef.current) uploadRef.current.value = ""
      if (captureRef.current) captureRef.current.value = ""
    }
  }

  async function openCamera() {
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      captureRef.current?.click()
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
      })
      streamRef.current = stream
      setCameraOpen(true)
    } catch {
      captureRef.current?.click()
    }
  }

  function snapPhoto() {
    const video = videoRef.current
    if (!video || video.videoWidth < 2) {
      setError("The camera is not ready yet. Wait a moment and try again.")
      return
    }
    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext("2d")
    if (!context) {
      setError("Could not capture this photo.")
      return
    }
    context.drawImage(video, 0, 0)
    canvas.toBlob(
      (blob) => {
        closeCamera()
        if (!blob) {
          setError("Could not capture this photo.")
          return
        }
        const file = new File([blob], "capture.jpg", { type: "image/jpeg" })
        void addPhoto(file)
      },
      "image/jpeg",
      0.92
    )
  }

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-semibold text-navy">Photos</h2>
        <span className="font-mono text-sm text-navy/60">{photos.length}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Take a photo with this device’s camera, or upload one from the library.
        Serial plate, defect, SkyCommand screen, or landed pose.
      </p>
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => void addPhoto(event.target.files?.[0])}
      />
      <input
        ref={captureRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(event) => void addPhoto(event.target.files?.[0])}
      />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button
          type="button"
          className="h-14 rounded-2xl text-base"
          disabled={busy}
          onClick={() => void openCamera()}
        >
          <Camera className="size-5" />
          {busy ? "Adding photo…" : "Take photo"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-14 rounded-2xl text-base"
          disabled={busy}
          onClick={() => uploadRef.current?.click()}
        >
          <ImageUp className="size-5" />
          Upload photo
        </Button>
      </div>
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

      {cameraOpen ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-navy text-white">
          <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
            <p className="font-heading text-lg font-semibold">Take photo</p>
            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-full bg-white/10"
              aria-label="Close camera"
              onClick={closeCamera}
            >
              <X className="size-5" />
            </button>
          </div>
          <video
            ref={videoRef}
            className="min-h-0 flex-1 bg-black object-cover"
            autoPlay
            muted
            playsInline
          />
          <div className="flex justify-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
            <Button
              type="button"
              className="h-16 w-full max-w-sm rounded-2xl bg-white text-base text-navy hover:bg-white/90"
              onClick={snapPhoto}
            >
              <Camera className="size-5" />
              Capture
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  )
}

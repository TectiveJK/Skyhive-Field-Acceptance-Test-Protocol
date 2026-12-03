export async function compressPhoto(file: File): Promise<string> {
  const source = await loadSource(file)
  const max = 1280
  const scale = Math.min(1, max / Math.max(source.width, source.height))
  const width = Math.max(1, Math.round(source.width * scale))
  const height = Math.max(1, Math.round(source.height * scale))
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) {
    source.close()
    throw new Error("Could not prepare this photo.")
  }
  source.draw(context, width, height)
  source.close()
  return canvas.toDataURL("image/jpeg", 0.72)
}

type Source = {
  width: number
  height: number
  draw: (context: CanvasRenderingContext2D, width: number, height: number) => void
  close: () => void
}

async function loadSource(file: File): Promise<Source> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file)
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (context, width, height) => context.drawImage(bitmap, 0, 0, width, height),
        close: () => bitmap.close(),
      }
    } catch {
      // Fall through for formats the bitmap decoder rejects.
    }
  }
  const url = URL.createObjectURL(file)
  const image = await loadImage(url)
  return {
    width: image.naturalWidth || image.width,
    height: image.naturalHeight || image.height,
    draw: (context, width, height) => context.drawImage(image, 0, 0, width, height),
    close: () => URL.revokeObjectURL(url),
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () =>
      reject(new Error("This photo format is not supported. Use JPEG or PNG."))
    image.src = url
  })
}

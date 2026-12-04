import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SkyHive Field Acceptance",
    short_name: "SkyHive FAT",
    description:
      "Field sell-readiness tests for a new-build SkyHive with five drones and fifteen batteries.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3efe6",
    theme_color: "#0e2a43",
    orientation: "any",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  }
}

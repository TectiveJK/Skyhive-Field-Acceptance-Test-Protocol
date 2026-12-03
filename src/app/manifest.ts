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
  }
}

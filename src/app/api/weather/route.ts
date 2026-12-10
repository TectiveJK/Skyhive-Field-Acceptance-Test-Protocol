import { fetchWeather, geocodePlace, parseCoordinate, sanitizePlaceQuery } from "@/lib/weather.server"
import { jsonPrivate, requireOperator } from "@/lib/require-operator"

export async function GET(request: Request) {
  const operator = await requireOperator()
  if (!operator.ok) return operator.response

  const url = new URL(request.url)
  const query = sanitizePlaceQuery(url.searchParams.get("q"))
  let lat = parseCoordinate(url.searchParams.get("lat"), -90, 90)
  let lon = parseCoordinate(url.searchParams.get("lon"), -180, 180)
  let label = "This site"

  try {
    if (query) {
      const place = await geocodePlace(query)
      if (!place) {
        return jsonPrivate({ error: `Could not find “${query}” on the map.` }, 404)
      }
      lat = place.lat
      lon = place.lon
      label = place.label
    }
    if (lat === null || lon === null) {
      return jsonPrivate({ error: "Need a site name or coordinates." }, 400)
    }
    const weather = await fetchWeather(lat, lon, label)
    return jsonPrivate(weather)
  } catch {
    return jsonPrivate({ error: "Live weather is unavailable right now." }, 502)
  }
}

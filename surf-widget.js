// Random US Surf Spot — Minimalist Lock Screen Widget
// Scriptable script
// Picks a random surf spot from ~200 across the US West and East coasts and
// shows current conditions, in the same style as the game widget (Apple's
// system/SF fonts, dim-white hierarchy, values right-aligned).
//
//   [~] Steamer Lane ........ 4.2 ft
//   12s · NW swell ............ Good
//   8 mph offshore · Water 58°    CA
//
// Data: Open-Meteo marine + forecast APIs (free, no API key).
// NOTE: wave data is model-based (not a buoy or surf-cam reading), so treat
// the numbers as a good estimate rather than gospel.

// [name, state, lat, lon, faces]
// "faces" = compass bearing the beach looks out toward the ocean. It's used
// to tell offshore wind (blowing from land to sea) from onshore.
const SPOTS = [
  // ---- Washington ----
  ["Westport", "WA", 46.89, -124.12, 270],
  ["Ocean Shores", "WA", 46.97, -124.17, 270],
  ["Kalaloch", "WA", 47.61, -124.38, 270],
  ["La Push", "WA", 47.91, -124.64, 270],
  ["Shi Shi Beach", "WA", 48.28, -124.68, 270],
  ["Long Beach", "WA", 46.35, -124.06, 270],
  // ---- Oregon ----
  ["Gearhart", "OR", 46.02, -123.92, 270],
  ["Seaside", "OR", 45.99, -123.93, 270],
  ["Cannon Beach", "OR", 45.89, -123.97, 270],
  ["Short Sands", "OR", 45.76, -123.97, 270],
  ["Manzanita", "OR", 45.72, -123.94, 270],
  ["Rockaway Beach", "OR", 45.61, -123.95, 270],
  ["Pacific City", "OR", 45.20, -123.97, 270],
  ["Lincoln City", "OR", 44.96, -124.02, 270],
  ["Agate Beach", "OR", 44.67, -124.07, 270],
  ["Yachats", "OR", 44.31, -124.11, 270],
  ["South Jetty", "OR", 43.95, -124.13, 270],
  ["Bastendorff", "OR", 43.34, -124.36, 270],
  ["Bandon", "OR", 43.12, -124.43, 270],
  ["Port Orford", "OR", 42.74, -124.50, 270],
  ["Gold Beach", "OR", 42.41, -124.43, 270],
  ["Brookings", "OR", 42.05, -124.28, 270],
  // ---- Northern California ----
  ["Crescent City", "CA", 41.74, -124.20, 270],
  ["Moonstone Beach", "CA", 41.03, -124.11, 270],
  ["Samoa", "CA", 40.82, -124.19, 270],
  ["Shelter Cove", "CA", 40.03, -124.07, 250],
  ["Fort Bragg", "CA", 39.45, -123.81, 270],
  ["Mendocino", "CA", 39.30, -123.80, 270],
  ["Point Arena", "CA", 38.91, -123.71, 270],
  ["Salmon Creek", "CA", 38.35, -123.07, 270],
  ["Stinson Beach", "CA", 37.90, -122.65, 230],
  ["Bolinas", "CA", 37.90, -122.69, 240],
  ["Fort Point", "CA", 37.81, -122.48, 270],
  ["Ocean Beach SF", "CA", 37.76, -122.51, 270],
  ["Linda Mar", "CA", 37.59, -122.50, 270],
  ["Mavericks", "CA", 37.49, -122.50, 270],
  ["Pescadero", "CA", 37.26, -122.41, 270],
  ["Davenport", "CA", 37.01, -122.19, 270],
  // ---- Central California ----
  ["Steamer Lane", "CA", 36.95, -122.03, 170],
  ["Pleasure Point", "CA", 36.96, -121.97, 180],
  ["Capitola", "CA", 36.97, -121.95, 180],
  ["Manresa", "CA", 36.93, -121.87, 210],
  ["Moss Landing", "CA", 36.80, -121.79, 270],
  ["Marina State Beach", "CA", 36.69, -121.82, 270],
  ["Carmel River Beach", "CA", 36.54, -121.93, 260],
  ["Big Sur", "CA", 36.24, -121.82, 240],
  ["Morro Bay", "CA", 35.37, -120.86, 270],
  ["Pismo Beach", "CA", 35.14, -120.65, 230],
  ["Oceano Dunes", "CA", 35.10, -120.64, 260],
  ["Avila Beach", "CA", 35.18, -120.73, 180],
  ["Jalama Beach", "CA", 34.51, -120.50, 240],
  ["Gaviota", "CA", 34.47, -120.23, 180],
  ["Refugio", "CA", 34.46, -120.07, 180],
  ["Leadbetter", "CA", 34.40, -119.69, 180],
  ["Rincon", "CA", 34.37, -119.48, 230],
  ["C Street Ventura", "CA", 34.27, -119.30, 220],
  ["Silver Strand", "CA", 34.16, -119.25, 230],
  ["Port Hueneme", "CA", 34.14, -119.21, 220],
  ["Zuma Beach", "CA", 34.02, -118.82, 190],
  ["Malibu Surfrider", "CA", 34.03, -118.68, 180],
  // ---- Southern California ----
  ["County Line", "CA", 34.05, -118.97, 200],
  ["Santa Monica", "CA", 34.01, -118.50, 220],
  ["Venice Breakwater", "CA", 33.98, -118.48, 230],
  ["Manhattan Beach", "CA", 33.88, -118.41, 250],
  ["Hermosa Beach", "CA", 33.86, -118.40, 250],
  ["Redondo Beach", "CA", 33.84, -118.40, 250],
  ["Palos Verdes Cove", "CA", 33.74, -118.42, 200],
  ["Seal Beach", "CA", 33.74, -118.11, 200],
  ["Huntington Pier", "CA", 33.65, -118.00, 200],
  ["Newport Wedge", "CA", 33.59, -117.88, 190],
  ["Blackies", "CA", 33.60, -117.93, 190],
  ["Salt Creek", "CA", 33.47, -117.72, 220],
  ["Trestles", "CA", 33.38, -117.59, 200],
  ["San Onofre", "CA", 33.37, -117.57, 220],
  ["Oceanside Pier", "CA", 33.19, -117.39, 250],
  ["Swamis", "CA", 33.03, -117.30, 260],
  ["Cardiff Reef", "CA", 33.01, -117.28, 260],
  ["Del Mar", "CA", 32.96, -117.27, 260],
  ["Blacks Beach", "CA", 32.89, -117.26, 260],
  ["La Jolla Shores", "CA", 32.86, -117.26, 260],
  ["Windansea", "CA", 32.83, -117.28, 260],
  ["Pacific Beach", "CA", 32.80, -117.26, 260],
  ["Ocean Beach SD", "CA", 32.75, -117.26, 260],
  ["Imperial Beach", "CA", 32.58, -117.14, 260],
  // ---- Maine ----
  ["Higgins Beach", "ME", 43.57, -70.20, 120],
  ["Old Orchard Beach", "ME", 43.51, -70.38, 120],
  ["Gooch's Beach", "ME", 43.35, -70.50, 120],
  ["Ogunquit Beach", "ME", 43.25, -70.59, 100],
  ["York Long Sands", "ME", 43.17, -70.60, 100],
  ["Reid State Park", "ME", 43.79, -69.72, 160],
  // ---- New Hampshire ----
  ["Hampton Beach", "NH", 42.91, -70.81, 90],
  ["Rye Jenness Beach", "NH", 43.00, -70.76, 90],
  ["Seabrook", "NH", 42.89, -70.81, 90],
  // ---- Massachusetts ----
  ["Good Harbor", "MA", 42.61, -70.59, 100],
  ["Nahant", "MA", 42.43, -70.92, 90],
  ["Revere Beach", "MA", 42.41, -70.99, 90],
  ["Nantasket Beach", "MA", 42.27, -70.85, 90],
  ["Cedar Point Scituate", "MA", 42.20, -70.71, 90],
  ["Green Harbor", "MA", 42.07, -70.64, 90],
  ["Duxbury Beach", "MA", 42.02, -70.65, 90],
  ["Race Point", "MA", 42.08, -70.24, 330],
  ["Cahoon Hollow", "MA", 41.96, -69.99, 90],
  ["Marconi Beach", "MA", 41.89, -69.96, 90],
  ["Nauset Beach", "MA", 41.86, -69.94, 90],
  ["Cisco Beach", "MA", 41.26, -70.13, 180],
  ["South Beach Vineyard", "MA", 41.36, -70.55, 180],
  // ---- Rhode Island ----
  ["Narragansett Beach", "RI", 41.43, -71.45, 180],
  ["Point Judith", "RI", 41.36, -71.48, 180],
  ["Matunuck", "RI", 41.38, -71.54, 180],
  ["Misquamicut", "RI", 41.32, -71.80, 180],
  ["Second Beach", "RI", 41.48, -71.25, 180],
  ["Ruggles", "RI", 41.45, -71.38, 150],
  // ---- Connecticut ----
  ["Hammonasset", "CT", 41.26, -72.55, 180],
  ["Rocky Neck", "CT", 41.30, -72.23, 180],
  // ---- Long Island, NY ----
  ["Ditch Plains", "NY", 41.04, -71.86, 180],
  ["Hither Hills", "NY", 41.01, -72.00, 180],
  ["Amagansett", "NY", 40.97, -72.12, 180],
  ["Sagg Main", "NY", 40.93, -72.28, 180],
  ["Coopers Beach", "NY", 40.84, -72.45, 180],
  ["Westhampton", "NY", 40.80, -72.65, 180],
  ["Gilgo Beach", "NY", 40.62, -73.40, 180],
  ["Robert Moses", "NY", 40.62, -73.26, 180],
  ["Fire Island", "NY", 40.65, -73.16, 180],
  ["Jones Beach", "NY", 40.59, -73.50, 180],
  ["Lido Beach", "NY", 40.59, -73.62, 180],
  ["Long Beach NY", "NY", 40.58, -73.66, 180],
  ["The Rockaways", "NY", 40.58, -73.81, 180],
  // ---- New Jersey ----
  ["Sandy Hook", "NJ", 40.46, -74.00, 100],
  ["Long Branch", "NJ", 40.30, -73.98, 90],
  ["Asbury Park", "NJ", 40.22, -74.00, 90],
  ["Belmar", "NJ", 40.18, -74.01, 90],
  ["Manasquan Inlet", "NJ", 40.10, -74.03, 90],
  ["Point Pleasant", "NJ", 40.09, -74.04, 90],
  ["Seaside Heights", "NJ", 39.94, -74.07, 90],
  ["Island Beach", "NJ", 39.79, -74.10, 90],
  ["Ship Bottom LBI", "NJ", 39.65, -74.18, 100],
  ["Atlantic City", "NJ", 39.36, -74.42, 120],
  ["Ocean City NJ", "NJ", 39.27, -74.57, 120],
  ["Avalon", "NJ", 39.10, -74.71, 110],
  ["Wildwood", "NJ", 38.99, -74.81, 120],
  ["Cape May", "NJ", 38.93, -74.91, 140],
  // ---- Delaware / Maryland / Virginia ----
  ["Rehoboth Beach", "DE", 38.72, -75.08, 90],
  ["Dewey Beach", "DE", 38.69, -75.07, 90],
  ["Bethany Beach", "DE", 38.54, -75.06, 90],
  ["Fenwick Island", "DE", 38.46, -75.05, 90],
  ["Ocean City MD", "MD", 38.33, -75.08, 90],
  ["Assateague", "MD", 38.20, -75.15, 90],
  ["Chincoteague", "VA", 37.91, -75.34, 90],
  ["Virginia Beach", "VA", 36.85, -75.97, 70],
  ["Sandbridge", "VA", 36.73, -75.94, 90],
  // ---- North Carolina ----
  ["Corolla", "NC", 36.38, -75.83, 90],
  ["Duck", "NC", 36.17, -75.75, 90],
  ["Kitty Hawk", "NC", 36.06, -75.70, 90],
  ["Jennettes Pier", "NC", 35.91, -75.60, 90],
  ["Rodanthe", "NC", 35.60, -75.46, 90],
  ["Avon", "NC", 35.35, -75.50, 90],
  ["Cape Hatteras", "NC", 35.25, -75.52, 150],
  ["Frisco", "NC", 35.23, -75.62, 180],
  ["Ocracoke", "NC", 35.11, -75.98, 120],
  ["Cape Lookout", "NC", 34.60, -76.53, 180],
  ["Emerald Isle", "NC", 34.66, -77.03, 180],
  ["Topsail Beach", "NC", 34.37, -77.63, 150],
  ["Wrightsville Beach", "NC", 34.21, -77.80, 135],
  ["Carolina Beach", "NC", 34.04, -77.89, 135],
  ["Kure Beach", "NC", 33.99, -77.90, 135],
  ["Oak Island", "NC", 33.91, -78.15, 170],
  // ---- South Carolina ----
  ["Myrtle Beach", "SC", 33.69, -78.89, 110],
  ["Garden City", "SC", 33.57, -79.00, 120],
  ["Pawleys Island", "SC", 33.43, -79.12, 130],
  ["Isle of Palms", "SC", 32.78, -79.79, 110],
  ["Sullivan's Island", "SC", 32.76, -79.84, 110],
  ["Folly Beach", "SC", 32.65, -79.94, 110],
  ["Edisto Beach", "SC", 32.49, -80.29, 150],
  ["Hilton Head", "SC", 32.18, -80.73, 120],
  // ---- Georgia ----
  ["Tybee Island", "GA", 32.00, -80.84, 100],
  ["St. Simons", "GA", 31.13, -81.37, 100],
  ["Sea Island", "GA", 31.19, -81.33, 100],
  ["Jekyll Island", "GA", 31.05, -81.41, 100],
  ["Cumberland Island", "GA", 30.86, -81.43, 90],
  // ---- Florida (Atlantic) ----
  ["Amelia Island", "FL", 30.67, -81.45, 90],
  ["Jacksonville Beach", "FL", 30.29, -81.39, 90],
  ["Atlantic Beach", "FL", 30.33, -81.40, 90],
  ["Ponte Vedra", "FL", 30.24, -81.38, 90],
  ["St. Augustine Beach", "FL", 29.85, -81.27, 90],
  ["Flagler Beach", "FL", 29.47, -81.13, 90],
  ["Daytona Beach", "FL", 29.21, -81.01, 90],
  ["New Smyrna Beach", "FL", 29.04, -80.90, 90],
  ["Canaveral Seashore", "FL", 28.66, -80.62, 90],
  ["Cocoa Beach Pier", "FL", 28.32, -80.60, 90],
  ["Satellite Beach", "FL", 28.17, -80.59, 90],
  ["Melbourne Beach", "FL", 28.07, -80.56, 90],
  ["Sebastian Inlet", "FL", 27.86, -80.45, 90],
  ["Vero Beach", "FL", 27.64, -80.36, 90],
  ["Fort Pierce Jetty", "FL", 27.47, -80.29, 90],
  ["Stuart Beach", "FL", 27.20, -80.17, 90],
  ["Jupiter Inlet", "FL", 26.95, -80.07, 90],
  ["Juno Beach", "FL", 26.88, -80.05, 90],
  ["Lake Worth Pier", "FL", 26.61, -80.03, 90],
  ["Boynton Inlet", "FL", 26.55, -80.04, 90],
  ["Delray Beach", "FL", 26.46, -80.06, 90],
  ["Pompano Beach", "FL", 26.23, -80.09, 90],
  ["Fort Lauderdale", "FL", 26.12, -80.10, 90],
  ["Haulover", "FL", 25.90, -80.12, 90],
  ["South Beach", "FL", 25.78, -80.13, 90],
  ["Key Biscayne", "FL", 25.69, -80.16, 100],
]
// END SPOTS

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
function toCompass(deg) {
  return COMPASS[Math.round(deg / 45) % 8]
}

// Smallest angle between two compass bearings (0–180).
function angleDiff(a, b) {
  return Math.abs(((a - b + 540) % 360) - 180)
}

// Offshore wind blows from land to sea, i.e. it comes FROM the direction
// opposite to the way the beach faces.
function windType(windFromDeg, speedMph, faces) {
  if (speedMph < 5) return "light"
  const diff = angleDiff(windFromDeg, faces)
  if (diff >= 120) return "offshore"
  if (diff <= 60) return "onshore"
  return "cross-shore"
}

// Rough surf rating from size, period and wind. Not a substitute for
// looking at the actual water.
function rate(heightFt, periodSec, wType, speedMph) {
  if (heightFt < 1) return "Flat"
  let score = 0
  if (heightFt >= 3 && heightFt <= 8) score += 3
  else if (heightFt >= 2 && heightFt < 3) score += 2
  else if (heightFt > 8 && heightFt <= 12) score += 2
  else score += 1

  if (periodSec >= 12) score += 3
  else if (periodSec >= 9) score += 2
  else if (periodSec >= 6) score += 1

  if (wType === "light") score += 2
  else if (wType === "offshore") score += speedMph < 25 ? 2 : 1
  else if (wType === "cross-shore") score += 1
  else if (speedMph < 10) score += 1 // onshore, but gentle

  if (score >= 7) return "Great"
  if (score >= 5) return "Good"
  if (score >= 3) return "Fair"
  return "Poor"
}

async function getConditions(spot) {
  const [, , lat, lon, faces] = spot

  const marineUrl =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}` +
    `&current=wave_height,wave_period,wave_direction,swell_wave_height,swell_wave_period,swell_wave_direction,sea_surface_temperature` +
    `&length_unit=imperial&timezone=auto`
  const windUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=wind_speed_10m,wind_direction_10m` +
    `&wind_speed_unit=mph&timezone=auto`

  const [marine, wind] = await Promise.all([
    new Request(marineUrl).loadJSON(),
    new Request(windUrl).loadJSON(),
  ])

  const m = marine.current
  if (!m || m.wave_height == null) return null // no ocean grid cell here

  // Prefer the swell component for period/direction when the model has it.
  const heightFt = m.wave_height
  const period = Math.round(m.swell_wave_period ?? m.wave_period ?? 0)
  const dir = m.swell_wave_direction ?? m.wave_direction
  const waterF = m.sea_surface_temperature != null
    ? Math.round(m.sea_surface_temperature * 9 / 5 + 32) // API returns °C
    : null

  const windMph = Math.round(wind.current.wind_speed_10m)
  const windDir = wind.current.wind_direction_10m
  const wType = windType(windDir, windMph, faces)

  return {
    heightFt,
    period,
    swellDir: dir != null ? toCompass(dir) : "",
    waterF,
    windMph,
    wType,
    rating: rate(heightFt, period, wType, windMph),
  }
}

// Try a few random spots in case one lands on a grid cell with no data.
async function getRandomSpot() {
  for (let i = 0; i < 3; i++) {
    const spot = pickRandom(SPOTS)
    try {
      const c = await getConditions(spot)
      if (c) return { spot, c }
    } catch (e) {}
  }
  return null
}

async function createWidget() {
  const widget = new ListWidget()
  widget.backgroundColor = Color.black()
  widget.setPadding(1, 9, 1, 9)
  widget.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000)

  const dimWhite = new Color("#ffffff", 0.6)

  const result = await getRandomSpot()
  if (!result) {
    const t = widget.addText("Surf unavailable")
    t.font = Font.lightSystemFont(14)
    t.textColor = dimWhite
    return widget
  }

  const { spot, c } = result
  const [name, state] = spot

  // Row 1: icon + spot name left, wave height right
  const row1 = widget.addStack()
  row1.layoutHorizontally()
  row1.centerAlignContent()

  const icon = row1.addImage(SFSymbol.named("water.waves").image)
  icon.imageSize = new Size(13, 13)
  icon.tintColor = Color.white()
  row1.addSpacer(5)

  const nameText = row1.addText(name)
  nameText.font = Font.regularSystemFont(13)
  nameText.textColor = Color.white()
  nameText.lineLimit = 1
  nameText.minimumScaleFactor = 0.7

  row1.addSpacer()

  const height = row1.addText(`${c.heightFt.toFixed(1)} ft`)
  height.font = Font.semiboldSystemFont(15)
  height.textColor = Color.white()

  widget.addSpacer(1)

  // Row 2: period + swell direction left, rating right
  const row2 = widget.addStack()
  row2.layoutHorizontally()
  row2.centerAlignContent()

  const swellParts = [c.period ? `${c.period}s` : "", c.swellDir ? `${c.swellDir} swell` : ""].filter(Boolean)
  const swellText = row2.addText(swellParts.join(" · "))
  swellText.font = Font.regularSystemFont(13)
  swellText.textColor = Color.white()
  swellText.lineLimit = 1

  row2.addSpacer()

  const ratingText = row2.addText(c.rating)
  ratingText.font = Font.regularSystemFont(13)
  ratingText.textColor = dimWhite

  widget.addSpacer(2)

  // Footer: wind + water temp left, state right
  const windLabel = c.wType === "light" ? "Light wind" : `${c.windMph} mph ${c.wType}`
  const footerParts = [windLabel, c.waterF != null ? `Water ${c.waterF}°` : ""].filter(Boolean)

  const footer = widget.addStack()
  footer.layoutHorizontally()
  footer.centerAlignContent()

  const left = footer.addText(footerParts.join(" · "))
  left.font = Font.lightSystemFont(9)
  left.textColor = dimWhite
  left.lineLimit = 1
  left.minimumScaleFactor = 0.7

  footer.addSpacer()

  const stateText = footer.addText(state)
  stateText.font = Font.lightSystemFont(9)
  stateText.textColor = dimWhite

  return widget
}

const widget = await createWidget()

if (config.runsInWidget) {
  Script.setWidget(widget)
} else {
  widget.presentAccessoryRectangular()
}

Script.complete()

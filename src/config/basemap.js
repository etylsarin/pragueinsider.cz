/**
 * The map everything on the site is drawn from: our own extract of Protomaps' OpenStreetMap tiles.
 *
 * One file has to choose between detail and reach, so there are two. `near` holds Prague and only
 * the zooms from HANDOVER_ZOOM up; `far` holds the zooms below it and reaches well past the city.
 * Zooms here are the ones the files count in, where a tile is 512 px wide.
 */
const HOST = 'https://tiles.monkilabs.dev'
const NEAR_URL = `${HOST}/prague/basemap.pmtiles`
const FAR_URL = `${HOST}/prague/basemap-far.pmtiles`
/** Map lettering and icons for the interactive map. The drawn ones use the page's own fonts. */
const ASSETS_URL = HOST
const HANDOVER_ZOOM = 13
const MAX_ZOOM = 15

/** What the near file covers. The gate refuses an article whose pin is outside it. */
const BOUNDS = { west: 14.1543, south: 49.8969, east: 14.777, north: 50.2224 }
/** What the far file covers. */
const FAR_BOUNDS = { west: 13.734, south: 49.627, east: 15.197, north: 50.492 }

/**
 * OpenStreetMap's licence asks for the credit, with the link, wherever the map is shown. Protomaps
 * made the tiles.
 */
const CREDITS = [
  { name: '© OpenStreetMap', href: 'https://www.openstreetmap.org/copyright' },
  { name: 'Protomaps', href: 'https://protomaps.com' },
]

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** `ink` laid over `ground` at a strength from 0 to 1, as the solid colour it comes out as. */
const tint = (ink, ground, strength) => {
  const over = channels(ground)
  return `#${channels(ink)
    .map((value, i) => Math.round(value * strength + over[i] * (1 - strength)).toString(16).padStart(2, '0'))
    .join('')}`
}

const GROUND = '#f0eded' // surface-container
const OUTLINE = '#d0c4bb' // outline-variant

/**
 * The map is the ground a pin stands on, so it stays paler than any desk's colour. There is no
 * green or map blue among the design tokens: these are the public-space ground and the secondary
 * blue, thinned over the land colour. Solid rather than transparent, because neighbouring tiles
 * overlap and a see-through colour would show the seam.
 */
const PALETTE = {
  land: GROUND,
  green: tint('#3F5B34', GROUND, 0.16),
  water: tint('#00629e', GROUND, 0.2),
  yard: tint('#42362b', GROUND, 0.05),
  building: tint('#42362b', GROUND, 0.1),
  road: '#fcf9f8', // surface
  casing: OUTLINE,
  // For a view of the whole city, where the outlines of its streets would be all there is to see.
  casingPale: tint(OUTLINE, GROUND, 0.55),
  rail: tint('#7f756e', GROUND, 0.6),
}

module.exports = {
  NEAR_URL,
  FAR_URL,
  ASSETS_URL,
  HANDOVER_ZOOM,
  MAX_ZOOM,
  BOUNDS,
  FAR_BOUNDS,
  CREDITS,
  PALETTE,
}

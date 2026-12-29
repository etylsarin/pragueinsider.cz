/**
 * Draws a piece of our basemap as SVG. Runs in Node only: at build time for the article locator
 * (src/lib/staticmap.js) and by hand for the route diagrams (scripts/make-diagram.mjs).
 *
 * The tiles are vector data in one large file, read with range requests. Drawing them here means a
 * reader's browser never asks the tile host for anything on an article page.
 *
 * Everything takes a *frame*: `{ zoom, originX, originY, width, height }` in Web Mercator pixels, as
 * project() counts them.
 */

const { PMTiles, FetchSource } = require('pmtiles')
const { VectorTile } = require('@mapbox/vector-tile')
const { PbfReader } = require('pbf')
const { NEAR_URL, FAR_URL, HANDOVER_ZOOM, MAX_ZOOM, PALETTE } = require('../config/basemap')

/** Frames count zoom the way raster maps do, with 256 px tiles. The files count in 512 px ones. */
const TILE = 256

/** Web Mercator, in pixels at the given zoom. */
function project(lat, lng, zoom) {
  const scale = TILE * 2 ** zoom
  const sin = Math.sin((lat * Math.PI) / 180)
  return {
    x: ((lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  }
}

/** Ground resolution at this latitude and zoom, for a scale bar. */
const metresPerPixel = (lat, zoom) => (156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** zoom

const ATTEMPTS = 3
const TIMEOUT = 20000
const PARALLEL = 6

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** At most `limit` of the given jobs at a time; the rest wait their turn. */
function queue(limit) {
  let running = 0
  const waiting = []
  return async (job) => {
    if (running >= limit) await new Promise((resolve) => waiting.push(resolve))
    running += 1
    try {
      return await job()
    } finally {
      running -= 1
      waiting.shift()?.()
    }
  }
}

/** One tile file over HTTP, with the retries pmtiles does not do itself. */
function remoteFile(url) {
  const http = new FetchSource(url)
  const slot = queue(PARALLEL)
  return new PMTiles({
    getKey: () => url,
    getBytes: (offset, length, signal, etag) =>
      slot(async () => {
        for (let attempt = 1; ; attempt += 1) {
          try {
            return await http.getBytes(offset, length, AbortSignal.timeout(TIMEOUT), etag)
          } catch (error) {
            // The file was replaced while we were reading it: pmtiles starts over by itself.
            if (error.name === 'EtagMismatch') throw error
            if (attempt === ATTEMPTS) {
              throw new Error(`${url} could not be read, ${ATTEMPTS} attempts: ${error.cause?.message || error.message}`)
            }
            await sleep(700 * attempt)
          }
        }
      }),
  })
}

/**
 * Reads tiles, each one once however many frames it is in. `tile()` answers null for a tile the
 * files do not have, which is how a frame past the edge of the map shows itself.
 */
function openBasemap() {
  const near = remoteFile(NEAR_URL)
  const far = remoteFile(FAR_URL)
  const tiles = new Map()

  const read = async (z, x, y) => {
    const found = await (z >= HANDOVER_ZOOM ? near : far).getZxy(z, x, y)
    return found ? new VectorTile(new PbfReader(new Uint8Array(found.data))) : null
  }

  return {
    tile(z, x, y) {
      const key = `${z}/${x}/${y}`
      if (!tiles.has(key)) tiles.set(key, read(z, x, y))
      return tiles.get(key)
    },
  }
}

/** The tiles a frame covers, with their data. Null when any of them is missing. */
async function tilesFor(basemap, frame) {
  const z = Math.min(frame.zoom - 1, MAX_ZOOM)
  const size = TILE * 2 ** (frame.zoom - z)
  const jobs = []
  for (let y = Math.floor(frame.originY / size); y * size < frame.originY + frame.height; y += 1) {
    for (let x = Math.floor(frame.originX / size); x * size < frame.originX + frame.width; x += 1) {
      jobs.push(
        basemap.tile(z, x, y).then((data) => data && { data, size, left: x * size - frame.originX, top: y * size - frame.originY })
      )
    }
  }
  const found = await Promise.all(jobs)
  return found.every(Boolean) ? found : null
}

/** Every feature of a layer in the frame, with its geometry in the frame's own pixels. */
function* featuresOf(tiles, name) {
  for (const { data, size, left, top } of tiles) {
    const layer = data.layers[name]
    if (!layer) continue
    const scale = size / layer.extent
    for (let i = 0; i < layer.length; i += 1) {
      const feature = layer.feature(i)
      yield {
        type: feature.type,
        properties: feature.properties,
        geometry: () => feature.loadGeometry().map((ring) => ring.map((p) => ({ x: p.x * scale + left, y: p.y * scale + top }))),
      }
    }
  }
}

const POINT = 1
const LINE = 2
const POLYGON = 3

/** Room past the frame, so that the edges clipping makes are never on show. */
const BLEED = 12

/** A ring cut to the frame, one side after another (Sutherland-Hodgman). */
function clipRing(ring, box) {
  const sides = [
    [(p) => p.x >= box.left, (a, b) => crossing(a, b, 'x', box.left)],
    [(p) => p.x <= box.right, (a, b) => crossing(a, b, 'x', box.right)],
    [(p) => p.y >= box.top, (a, b) => crossing(a, b, 'y', box.top)],
    [(p) => p.y <= box.bottom, (a, b) => crossing(a, b, 'y', box.bottom)],
  ]
  let points = ring
  for (const [inside, cut] of sides) {
    const kept = []
    points.forEach((point, i) => {
      const before = points[(i + points.length - 1) % points.length]
      if (inside(point) !== inside(before)) kept.push(cut(before, point))
      if (inside(point)) kept.push(point)
    })
    points = kept
  }
  return points
}

/** Where a segment meets a vertical (`axis` x) or horizontal (y) line. */
function crossing(a, b, axis, at) {
  const t = (at - a[axis]) / (b[axis] - a[axis])
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

/** The pieces of a line that run through the box. Whole segments: a few pixels over do no harm. */
function clipLine(line, box) {
  const pieces = []
  let piece = null
  for (let i = 1; i < line.length; i += 1) {
    const [a, b] = [line[i - 1], line[i]]
    const near =
      Math.max(a.x, b.x) >= box.left && Math.min(a.x, b.x) <= box.right &&
      Math.max(a.y, b.y) >= box.top && Math.min(a.y, b.y) <= box.bottom
    if (!near) piece = null
    else if (piece) piece.push(b)
    else pieces.push((piece = [a, b]))
  }
  return pieces
}

const boxOf = (frame, room) => ({ left: -room, top: -room, right: frame.width + room, bottom: frame.height + room })

/** Path data on a tenth-of-a-pixel grid, in relative whole numbers: less than half the bytes. */
const GRID = 10

function pathData(lines, closed) {
  let data = ''
  for (const line of lines) {
    let [px, py] = [0, 0]
    let steps = ''
    let count = 0
    line.forEach((point, i) => {
      const [x, y] = [Math.round(point.x * GRID), Math.round(point.y * GRID)]
      if (i === 0) steps = `M${x} ${y}l`
      else if (x !== px || y !== py) {
        steps += `${count ? ' ' : ''}${x - px} ${y - py}`
        count += 1
      }
      px = x
      py = y
    })
    if (count >= (closed ? 2 : 1)) data += steps.replace(/ -/g, '-') + (closed ? 'z' : '')
  }
  return data
}

const GREEN = new Set([
  'park', 'garden', 'village_green', 'grass', 'grassland', 'forest', 'wood', 'scrub', 'meadow', 'cemetery',
  'recreation_ground', 'golf_course', 'nature_reserve', 'allotments', 'orchard', 'pitch', 'playground', 'dog_park', 'zoo',
])
const YARD = new Set(['railway', 'industrial', 'commercial', 'aerodrome', 'hospital'])

/**
 * How a road is drawn: its rank, which decides what lies on top, and its width at zoom 15. Pavements
 * and crossings run along streets that are already there, and only make them look frayed.
 */
function roadStyle({ kind, kind_detail: detail, service }) {
  if (kind === 'highway') return { rank: 6, width: 7.5 }
  if (kind === 'major_road') {
    if (/^(trunk|primary)/.test(detail)) return { rank: 5, width: 6.5 }
    return /^secondary/.test(detail) ? { rank: 4, width: 5.5 } : { rank: 3, width: 4.8 }
  }
  if (kind === 'minor_road' || detail === 'living_street' || detail === 'busway') {
    return detail === 'service' || service ? { rank: 1, width: 1.6 } : { rank: 2, width: 3.4 }
  }
  if (kind === 'path') {
    if (detail === 'pedestrian') return { rank: 1, width: 2.2 }
    return ['sidewalk', 'crossing', 'corridor', 'pier', 'driveway'].includes(detail) ? null : { rank: 0, width: 0.8 }
  }
  return null
}

/** Streets keep a readable width further out than their real one, and grow slower than it further in. */
const widthAt = (width, zoom) => width * 2 ** ((zoom - 15) * 0.6)

/** The frame as SVG elements, on a canvas GRID times the frame's size. */
function draw(tiles, frame) {
  const box = boxOf(frame, BLEED)
  const areas = { yard: '', green: '', water: '', building: '' }
  const addArea = (key, feature) => {
    areas[key] += pathData(feature.geometry().map((ring) => clipRing(ring, box)), true)
  }

  for (const feature of featuresOf(tiles, 'landuse')) {
    if (feature.type !== POLYGON) continue
    if (GREEN.has(feature.properties.kind)) addArea('green', feature)
    else if (YARD.has(feature.properties.kind)) addArea('yard', feature)
  }
  let streams = ''
  for (const feature of featuresOf(tiles, 'water')) {
    if (feature.type === POLYGON) addArea('water', feature)
    // A river also comes as a line down its middle, which is there for its name.
    else if (feature.type === LINE && feature.properties.kind === 'stream' && !feature.properties.tunnel) {
      streams += pathData(feature.geometry().flatMap((line) => clipLine(line, box)))
    }
  }
  for (const feature of featuresOf(tiles, 'buildings')) if (feature.type === POLYGON) addArea('building', feature)

  // Drawn in this order: streets first and bridges over them; within each, casings under fills and
  // small streets under large ones.
  const roads = new Map()
  let rails = ''
  let tunnels = ''
  for (const feature of featuresOf(tiles, 'roads')) {
    const { kind, kind_detail: detail, is_tunnel: tunnel, is_bridge: bridge, service } = feature.properties
    const lines = () => pathData(feature.geometry().flatMap((line) => clipLine(line, box)))
    if (kind === 'rail') {
      if (!tunnel && !['subway', 'tram', 'funicular'].includes(detail) && !service) rails += lines()
      continue
    }
    const style = roadStyle(feature.properties)
    if (!style) continue
    if (tunnel) {
      if (style.rank >= 3) tunnels += lines()
      continue
    }
    const key = `${bridge ? 1 : 0}${style.rank}`
    if (!roads.has(key)) roads.set(key, { ...style, data: '' })
    roads.get(key).data += lines()
  }

  const fill = (colour, data) => (data ? `<path fill="${colour}" d="${data}"/>` : '')
  const stroke = (colour, width, data, more = '') =>
    data ? `<path stroke="${colour}" stroke-width="${(width * GRID).toFixed(0)}"${more} d="${data}"/>` : ''

  // From further out a town is mostly the outlines of its small streets, and they shout down whatever
  // is drawn on top. So they pale, and then only the main roads keep one.
  const casing = frame.zoom >= 15 ? PALETTE.casing : PALETTE.casingPale
  const outlined = frame.zoom >= 14 ? 1 : 3
  const streets = ['0', '1'].map((level) => {
    const drawn = [...roads.entries()].filter(([key]) => key[0] === level).sort(([a], [b]) => (a < b ? -1 : 1)).map(([, road]) => road)
    // A bridge's casing ends square, or its round ends lie across the street it lands on.
    const ends = level === '1' ? ' stroke-linecap="butt"' : ''
    return [
      ...drawn.filter((road) => road.rank >= outlined).map((road) => stroke(casing, widthAt(road.width, frame.zoom) + 1.2, road.data, ends)),
      ...drawn.map((road) => stroke(PALETTE.road, widthAt(road.width, frame.zoom), road.data)),
    ].join('')
  })

  return [
    `<path fill="${PALETTE.land}" d="M0 0h${frame.width * GRID}v${frame.height * GRID}H0z"/>`,
    fill(PALETTE.yard, areas.yard),
    fill(PALETTE.green, areas.green),
    fill(PALETTE.water, areas.water),
    '<g fill="none" stroke-linejoin="round">',
    stroke(PALETTE.water, 1.6, streams),
    '</g>',
    fill(PALETTE.building, areas.building),
    '<g fill="none" stroke-linejoin="round" stroke-linecap="round">',
    stroke(PALETTE.casing, 1.4, tunnels, ' stroke-dasharray="40 30" stroke-linecap="butt"'),
    streets[0],
    stroke(PALETTE.rail, widthAt(1.1, frame.zoom), rails),
    streets[1],
    '</g>',
  ].join('')
}

/** The frame as a whole SVG file. */
const svgFile = (frame, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${frame.width}" height="${frame.height}" viewBox="0 0 ${frame.width * GRID} ${frame.height * GRID}">${body}</svg>`

module.exports = {
  TILE,
  POINT,
  LINE,
  POLYGON,
  project,
  metresPerPixel,
  openBasemap,
  tilesFor,
  featuresOf,
  clipLine,
  boxOf,
  draw,
  svgFile,
}

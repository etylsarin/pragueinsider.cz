/**
 * The article sidebar's locator: a real map with no JavaScript and nothing from another domain.
 *
 * gatsby-node.js calls this once per place while the site is built. The drawing is written to a file
 * the site serves itself; the lettering is not in it, because an SVG in an image tag cannot use the
 * page's fonts. It comes back as data and LocationBox.jsx sets it as text over the drawing.
 */

const { LINE, POINT, POLYGON, project, metresPerPixel, tilesFor, featuresOf, clipLine, boxOf, draw, svgFile } = require('./basemap')

/**
 * How much ground is in frame, not the size on screen: the page scales the whole panel to the
 * sidebar, which is about 240 CSS px on a desktop grid and the full column on a phone. The first
 * zoom below puts a kilometre in it. A wider view has room for fewer street names, and the street you
 * are looking at is the only thing the panel is for.
 */
const VIEW = { width: 320, height: 240 }

/**
 * Tried in order. A field on the edge of the city has nothing to name within half a kilometre, and a
 * map without a name on it says nothing about where it is, so the frame steps back until it has some.
 * The last one comes from the wide file, which also has the places the detailed one stops short of.
 */
const ZOOMS = [15, 14, 13]
const ENOUGH_NAMES = 3

/** A scale bar is only worth drawing at a round number, so pick the roundest one that fits. */
const BAR_STEPS = [50, 100, 200, 500, 1000, 2000]

function scaleBar(lat, zoom, maxPixels) {
  const perPixel = metresPerPixel(lat, zoom)
  const metres = [...BAR_STEPS].reverse().find((step) => step / perPixel <= maxPixels) || BAR_STEPS[0]
  return {
    metres,
    pixels: Math.round(metres / perPixel),
    label: metres >= 1000 ? `${metres / 1000} km` : `${metres} m`,
  }
}

/** Lettering size in the frame's units: 10 CSS px where the panel is at its narrowest on a desktop. */
const TYPE = 13

/** Letter widths of Hanken Grotesk Medium in hundredths of the type size, rounded up into groups. */
const LETTERS = [
  [27, 'ijíIÍl .,\'()'],
  [35, 'frřt-'],
  [48, 'szšžťcgčL–/'],
  [55, 'vxyýaekáéěhnuňúůJ'],
  [66, 'KAÁXUÚV'],
  [76, 'wOÓďCČGQDHNĎŇ'],
  [96, 'mMW'],
]
const letterWidth = (letter) => LETTERS.find(([, letters]) => letters.includes(letter))?.[0] ?? 60
const textWidth = (text) => ([...text].reduce((sum, letter) => sum + letterWidth(letter), 0) / 100) * TYPE

const between = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)

/** A rectangle at an angle, by its four corners. */
function rectangle(x, y, width, height, angle = 0) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([h, v]) => ({
    x: x + (h * width * cos - v * height * sin) / 2,
    y: y + (h * width * sin + v * height * cos) / 2,
  }))
}

/** Whether two rectangles touch: they do unless a line along one of their sides parts them. */
function touch(a, b) {
  for (const [one, other] of [[a, b], [b, a]]) {
    for (const i of [0, 1]) {
      const axis = { x: one[i + 1].x - one[i].x, y: one[i + 1].y - one[i].y }
      const reach = (corners) => corners.map((p) => p.x * axis.x + p.y * axis.y)
      const [p, q] = [reach(one), reach(other)]
      if (Math.max(...p) < Math.min(...q) || Math.max(...q) < Math.min(...p)) return false
    }
  }
  return true
}

/**
 * Lines that carry one name, joined where they meet end to end. A street arrives in pieces: it is cut
 * at every tile edge and wherever its class changes.
 */
function joined(lines) {
  const chains = []
  for (const line of [...lines].sort((a, b) => b.length - a.length)) {
    let points = line
    for (let i = 0; i < chains.length; i += 1) {
      const chain = chains[i]
      const [head, tail] = [chain[0], chain[chain.length - 1]]
      const [first, last] = [points[0], points[points.length - 1]]
      let merged = null
      if (between(tail, first) < 1) merged = [...chain, ...points.slice(1)]
      else if (between(tail, last) < 1) merged = [...chain, ...[...points].reverse().slice(1)]
      else if (between(head, last) < 1) merged = [...points, ...chain.slice(1)]
      else if (between(head, first) < 1) merged = [...[...points].reverse(), ...chain.slice(1)]
      if (!merged) continue
      chains.splice(i, 1)
      points = merged
      i = -1
    }
    chains.push(points)
  }
  return chains
}

const lengthOf = (line) => line.slice(1).reduce((sum, point, i) => sum + between(line[i], point), 0)

/** The part of a line between two distances along it. */
function stretch(line, from, to) {
  const points = []
  let walked = 0
  for (let i = 1; i < line.length; i += 1) {
    const [a, b] = [line[i - 1], line[i]]
    const step = between(a, b)
    const at = (distance) => ({ x: a.x + ((b.x - a.x) * (distance - walked)) / step, y: a.y + ((b.y - a.y) * (distance - walked)) / step })
    if (step > 0) {
      if (!points.length && walked + step >= from) points.push(at(from))
      if (points.length && walked + step >= to) return [...points, at(to)]
      if (points.length) points.push(b)
    }
    walked += step
  }
  return points
}

/** How far a street may bend away from a straight word set on it. */
const MAX_BEND = 3

/** Every place along a line where a word of this width sits straight, the ones nearest the pin first. */
function seatsAlong(line, width, pin) {
  const seats = []
  const length = lengthOf(line)
  for (let from = 0; from + width <= length; from += 6) {
    const part = stretch(line, from, from + width)
    const [a, b] = [part[0], part[part.length - 1]]
    const chord = between(a, b)
    if (chord < width * 0.95) continue
    const off = part.map((p) => ((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / chord)
    if (Math.max(...off) - Math.min(...off) > MAX_BEND) continue
    // Halfway between the line's furthest swings to either side, so the word sits on the street.
    const shift = (Math.max(...off) + Math.min(...off)) / 2
    const x = (a.x + b.x) / 2 + (shift * (b.y - a.y)) / chord
    const y = (a.y + b.y) / 2 - (shift * (b.x - a.x)) / chord
    let angle = Math.atan2(b.y - a.y, b.x - a.x)
    if (angle > Math.PI / 2) angle -= Math.PI
    if (angle <= -Math.PI / 2) angle += Math.PI
    seats.push({ x, y, angle })
  }
  return seats.sort((a, b) => between(a, pin) - between(b, pin))
}

/** Beside a point: right, left, below, above. */
const seatsBeside = (point, width) => [
  { x: point.x + width / 2 + 6, y: point.y },
  { x: point.x - width / 2 - 6, y: point.y },
  { x: point.x, y: point.y + TYPE },
  { x: point.x, y: point.y - TYPE },
]

/** Fewer words, all of them legible. The rest of the names are a click away, on the map page. */
const MAX_LABELS = 11

/**
 * OpenStreetMap also names every old mill and slope as a "locality", which no reader looks for, and a
 * map in Prague need not say Prague.
 */
const NAMED_PLACES = new Set(['suburb', 'quarter', 'neighbourhood', 'village', 'town'])
const NAMED_GREEN = new Set(['park', 'garden', 'forest', 'cemetery', 'nature_reserve', 'zoo'])

/** Whether a point is on the water, by how many of its banks lie to the left of it. */
function onWater(tiles, { x, y }) {
  let inside = false
  for (const feature of featuresOf(tiles, 'water')) {
    if (feature.type !== POLYGON) continue
    for (const ring of feature.geometry()) {
      ring.forEach((a, i) => {
        const b = ring[(i + ring.length - 1) % ring.length]
        if (a.y > y !== b.y > y && x > ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside
      })
    }
  }
  return inside
}

/** Everything in the frame that has a name, the most useful first. */
function candidates(tiles, frame, pin) {
  const box = boxOf(frame, 0)
  const lines = new Map()
  const gather = (feature, kind, weight) => {
    const { name } = feature.properties
    if (!name) return
    const key = `${kind}:${name}`
    if (!lines.has(key)) lines.set(key, { kind, name, weight, lines: [] })
    const entry = lines.get(key)
    entry.weight = Math.max(entry.weight, weight)
    entry.lines.push(...feature.geometry().flatMap((line) => clipLine(line, box)))
  }

  for (const feature of featuresOf(tiles, 'roads')) {
    const { kind, kind_detail: detail } = feature.properties
    if (feature.type !== LINE) continue
    if (kind === 'highway') gather(feature, 'street', 500)
    else if (kind === 'major_road') gather(feature, 'street', /^(trunk|primary)/.test(detail) ? 450 : /^secondary/.test(detail) ? 350 : 250)
    else if (kind === 'minor_road' && detail !== 'service') gather(feature, 'street', 0)
    else if (['pedestrian', 'living_street'].includes(detail)) gather(feature, 'street', 0)
  }
  for (const feature of featuresOf(tiles, 'water')) {
    if (feature.type === LINE && feature.properties.kind !== 'canal') gather(feature, 'water', 600)
  }

  const found = [...lines.values()].map((entry) => {
    const chains = joined(entry.lines)
    const length = Math.max(0, ...chains.map(lengthOf))
    // The street the pin stands on is the one the reader is looking for.
    const near = Math.min(Infinity, ...chains.flat().map((p) => between(p, pin)))
    const bonus = entry.kind === 'street' ? Math.max(0, 400 - near * 8) : 0
    return { ...entry, chains, score: entry.weight + Math.min(length, 300) + bonus }
  })

  const inside = (p) => p.x > 0 && p.y > 0 && p.x < frame.width && p.y < frame.height
  for (const [layer, field, values, kind, score] of [
    ['pois', 'kind', new Set(['station', 'aerodrome']), 'station', 640],
    ['pois', 'kind', NAMED_GREEN, 'green', 330],
    ['places', 'kind_detail', NAMED_PLACES, 'place', 300],
  ]) {
    for (const feature of featuresOf(tiles, layer)) {
      const { name } = feature.properties
      if (feature.type !== POINT || !name || !values.has(feature.properties[field])) continue
      const [[point]] = feature.geometry()
      if (inside(point)) found.push({ kind, name, point, score })
    }
  }
  return found.sort((a, b) => b.score - a.score || (a.name < b.name ? -1 : 1))
}

/** The names that fit without touching each other, the pin, the scale bar or the edge. */
function labelsFor(tiles, frame, pin, scale) {
  const taken = [
    rectangle(pin.x, pin.y, 24, 24),
    rectangle(7 + (scale.pixels + 10) / 2, frame.height - 17.5, scale.pixels + 14, 31),
  ]
  const labels = []
  const names = new Set()
  for (const { kind, name, chains, point } of candidates(tiles, frame, pin)) {
    if (labels.length === MAX_LABELS) break
    if (names.has(name)) continue
    const width = textWidth(name)
    const seats = chains
      ? chains.flatMap((chain) => seatsAlong(chain, width + 4, pin))
      : kind === 'station' ? seatsBeside(point, width) : [point]
    const area = ({ x, y, angle }, room) => rectangle(x, y, width + room, TYPE + 3, angle)
    const seat = seats.find((at) => {
      // The files do not say which streams run in a pipe, so a name goes only where water is on show.
      if (kind === 'water' && !onWater(tiles, at)) return false
      return (
        area(at, 6).every((p) => p.x > 0 && p.y > 0 && p.x < frame.width && p.y < frame.height) &&
        !taken.some((other) => touch(area(at, 6), other))
      )
    })
    if (!seat) continue
    names.add(name)
    // Room at the ends, or two streets in one line read as one long name.
    taken.push(area(seat, 22))
    if (kind === 'station') taken.push(rectangle(point.x, point.y, 8, 8))
    const round = (value) => Math.round(value * 10) / 10
    labels.push({
      kind,
      name,
      x: round(seat.x),
      y: round(seat.y),
      angle: round(((seat.angle || 0) * 180) / Math.PI),
      ...(kind === 'station' ? { dot: { x: round(point.x), y: round(point.y) } } : {}),
    })
  }
  return labels
}

/**
 * The drawing and everything set over it, or null when our map does not reach this place.
 * Coordinates are in the frame's units, so the page can scale the result to any box.
 */
async function drawLocator(basemap, { lat, lng }) {
  const { width, height } = VIEW
  const pin = { x: width / 2, y: height / 2 }
  let best = null
  for (const zoom of ZOOMS) {
    const point = project(lat, lng, zoom)
    const frame = { zoom, originX: point.x - pin.x, originY: point.y - pin.y, width, height }
    const tiles = await tilesFor(basemap, frame)
    if (!tiles) continue
    const scale = scaleBar(lat, zoom, width / 4)
    const labels = labelsFor(tiles, frame, pin, scale)
    if (!best || labels.length > best.map.labels.length) {
      best = { frame, tiles, map: { width, height, pin, scale, labels } }
    }
    if (labels.length >= ENOUGH_NAMES) break
  }
  return best && { svg: svgFile(best.frame, draw(best.tiles, best.frame)), map: best.map }
}

module.exports = { drawLocator }

#!/usr/bin/env node
/**
 * Publication gate.
 *
 * Nothing reaches the repo without passing this. It cannot tell whether an article is true —
 * only whether it is structurally publishable and properly sourced. That is a narrow promise,
 * and it is the one made on the Editorial Standards page.
 *
 * Usage:
 *   node scripts/validate-posts.mjs                 validate the content, the UI text and the hosts the code names
 *   node scripts/validate-posts.mjs --check-links   also HEAD every source URL (slow, networked)
 *   node scripts/validate-posts.mjs --quiet         only print problems
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const require = createRequire(import.meta.url)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const { CATEGORY_KEYS } = require(path.join(ROOT, 'src/config/categories.js'))
const { STATIC_PAGES } = require(path.join(ROOT, 'src/config/pages.js'))
const { reservedSlugs } = require(path.join(ROOT, 'src/lib/paths.js'))
const { LOCALES } = require(path.join(ROOT, 'src/config/site.js'))
const { STRINGS } = require(path.join(ROOT, 'src/i18n/ui.js'))
const { BOUNDS } = require(path.join(ROOT, 'src/config/basemap.js'))

const RESERVED = reservedSlugs()

/**
 * Every address the site's code may name. The privacy page promises that articles load nothing from
 * another domain and that the map page loads only its map, and a tile or font URL pasted into a
 * component breaks that promise without breaking the build. To add a host, check that page first.
 */
const CODE_HOSTS = new Set([
  'www.pragueinsider.cz',
  'tiles.monkilabs.dev', // the map
  'www.openstreetmap.org', // links in the map's credit
  'protomaps.com',
  'www.w3.org', // the SVG namespace, which nothing fetches
])

const MIN_BODY_CHARS = 800
const PLACEHOLDERS = [/\bTODO\b/, /\bTKTK\b/i, /\bXXX\b/, /\[insert/i, /\bLorem ipsum\b/i, /\bFIXME\b/]

const problems = []
const notes = []
const fail = (file, message) => problems.push({ file, message })
const warn = (file, message) => notes.push({ file, message })

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0

const isHttpUrl = (value) => {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** Frontmatter dates arrive from YAML as Date objects or strings depending on quoting. */
const toIsoDate = (value) => {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString().slice(0, 10)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    const parsed = new Date(value)
    return Number.isNaN(parsed.getTime()) ? null : value.slice(0, 10)
  }
  return null
}

/** Filenames only — a cover photo sits beside index.<locale>.md, never elsewhere in the tree. */
const PHOTO_FILENAME = /^[a-z0-9]+(?:[-_][a-z0-9]+)*\.(jpg|jpeg|png|webp|avif)$/
const PHOTO_MAX_BYTES = 900 * 1024
const MIN_ALT_CHARS = 15

/**
 * Covers come in three kinds, and each carries different obligations.
 *
 * The plate is the default and needs nothing. A **photograph** has to exist, be described for
 * anyone who cannot see it, and say who took it — and it is ours, because we do not publish
 * photography we do not own.
 *
 * A **visualisation** is the third kind, and it exists because of a gap the first two cannot
 * cover: an article about a building that has not been built cannot be illustrated by going and
 * photographing it. The render is the news. So a credited, linked visualisation released by the
 * investor or the designer is publishable — under conditions, all of them enforced here, because
 * every one of them is what separates this from lifting somebody's picture:
 *
 *   - it says who drew it (`credit`) — the studio where the source names one, otherwise the body
 *     that released it. That is the licence condition on nearly every press kit, not a courtesy,
 *     and guessing a studio is worse than naming the publisher: a wrong credit fails the licence
 *     and misattributes somebody's work at the same time;
 *   - it links where it came from (`source`), so a reader can check the provenance we claim;
 *   - it is labelled `kind: visualisation`, which makes the template mark it on the image itself.
 *
 * A **diagram** is the fourth kind and the only one we draw ourselves: a schematic of a route or
 * a scheme, made here from published data. It is not a photograph and not somebody's render, so it
 * is labelled as a drawing and it cites what the geometry was taken from — a line drawn on a map
 * makes a claim about where something goes, and a reader is entitled to check it against the
 * source. Credit is ours; `source` is where the route came from.
 *
 * A **handout** is a photograph somebody else took and issued for reporting. It is the newest kind
 * and the one that costs the most: for a long time this site said it published no photography it
 * did not own, and a handout is that promise given up rather than narrowed. It is here because the
 * desk decided the trade was worth it, and the Editorial Standards page now says so plainly rather
 * than keeping a rule the archive breaks. It carries the same obligations as a visualisation —
 * name the body that issued it, link where it came from — and `kind: photo` still means ours, so
 * the two can never be confused in the frontmatter.
 *
 * A **figure** is the cover for a story with no place in it at all — a fare, a contract, a bid
 * that came in over. `scripts/make-figure.mjs` sets the number the story turns on in the desk's
 * own ground and type. It is the only cover that states a fact on its face, so `cover.figure` has
 * to appear in the prose of both locales, compared on digits alone because Czech writes 4 750 and
 * English 4,750. A number on a cover that the article does not support is the worst thing this
 * could produce, and it is the one thing a gate can actually check.
 *
 * What this does not license is passing somebody else's photograph off as ours. A press photo of a real place
 * is a place we can go and photograph, and `kind: visualisation` on one would be a lie the gate
 * cannot detect — so that rule lives with the desk, on the Editorial Standards page.
 */
const COVER_KINDS = ['photo', 'visualisation', 'diagram', 'handout', 'figure']
/**
 * Does this figure appear in the prose? Compared on digits alone: Czech sets a thousands space and
 * English a comma, so "4 750" and "4,750" are the same claim written two ways, and a literal match
 * would reject a correct article for its own typography.
 */
const digitsAppearIn = (figure, body) => {
  const digits = (value) => String(value).replace(/[^0-9]/g, '')
  return digits(figure).length > 0 && digits(body).includes(digits(figure))
}

async function checkCover(file, fm, dir, body = '') {
  const cover = fm.cover
  if (cover === undefined) return

  // `variant` and `seed` used to vary the plate per article. Plates are now one per desk, so the
  // fields do nothing — reject them rather than let them sit in frontmatter looking meaningful.
  for (const dead of ['variant', 'seed']) {
    if (cover[dead] !== undefined) {
      fail(file, `cover.${dead} no longer does anything — plates are per desk, see scripts/make-covers.mjs`)
    }
  }

  const describes = ['alt', 'caption', 'credit', 'shot'].filter((key) => cover[key] !== undefined)

  if (cover.photo === undefined) {
    if (describes.length) {
      fail(file, `cover.${describes.join('/')} describes a photograph, but cover.photo is not set`)
    }
    return
  }

  if (!isNonEmptyString(cover.photo) || !PHOTO_FILENAME.test(cover.photo)) {
    fail(file, `cover.photo "${cover.photo}" must be a lowercase filename beside index.<locale>.md (jpg, png, webp or avif)`)
    return
  }

  try {
    const stat = await fs.stat(path.join(dir, cover.photo))
    if (stat.size > PHOTO_MAX_BYTES) {
      warn(file, `cover.photo is ${Math.round(stat.size / 1024)} KB — over ${PHOTO_MAX_BYTES / 1024} KB, run it back through scripts/attach-photo.mjs`)
    }
  } catch {
    fail(file, `cover.photo "${cover.photo}" is not in ${path.relative(ROOT, dir)}`)
  }

  // Alt text is the accessibility promise; a caption is editorial and a credit is the licence.
  if (!isNonEmptyString(cover.alt)) {
    fail(file, 'cover.alt is required on a photographed cover — describe what is in the frame')
  } else if (cover.alt.trim().length < MIN_ALT_CHARS) {
    fail(file, `cover.alt is ${cover.alt.trim().length} chars — too short to describe a photograph`)
  }
  if (!isNonEmptyString(cover.credit)) {
    fail(file, 'cover.credit is required on a photographed cover — we publish no uncredited photography')
  }

  const kind = cover.kind === undefined ? 'photo' : cover.kind
  if (!COVER_KINDS.includes(kind)) {
    fail(file, `cover.kind "${cover.kind}" must be one of: ${COVER_KINDS.join(', ')}`)
  }
  if (kind === 'figure') {
    if (!isNonEmptyString(cover.figure)) {
      fail(file, 'cover.figure is required on a figure plate — it is what the picture says')
    } else if (!digitsAppearIn(cover.figure, body)) {
      fail(
        file,
        `cover.figure "${cover.figure}" does not appear in the article — a number on the cover has ` +
          'to be a number the prose supports'
      )
    }
    // A plate drawn from nothing but the article needs no source — its sources are the article's.
    // One that sets borrowed artwork beside the figure does, and the credit has to name whoever
    // owns it, because that half of the picture is not ours.
    if (cover.source !== undefined && !isHttpUrl(cover.source)) {
      fail(file, 'cover.source on a figure plate must be the http(s) page the borrowed artwork came from')
    }
    if (cover.shot !== undefined) fail(file, 'cover.shot dates a photograph somebody took; a figure plate has no shot date')
  } else if (cover.figure !== undefined) {
    fail(file, 'cover.figure belongs to a figure plate')
  }

  if (kind === 'visualisation' || kind === 'diagram' || kind === 'handout') {
    if (!isHttpUrl(cover.source)) {
      fail(
        file,
        kind === 'diagram'
          ? 'cover.source must be the http(s) page the diagram was drawn from — a line on a map is a claim about where something goes'
          : `cover.source must be the http(s) page the ${kind} was published on — a reader has to be able to check where somebody else's picture came from`
      )
    }
    if (cover.shot !== undefined) {
      fail(file, `cover.shot dates a photograph somebody took; a ${kind} has no shot date`)
    }
  } else if (kind === 'photo' && cover.source !== undefined) {
    fail(file, `cover.source names where a picture came from, so it belongs to a ${COVER_KINDS.filter((k) => k !== 'photo').join(', ')} — kind: photo means the desk took it`)
  }
  if (!isNonEmptyString(cover.caption)) {
    warn(file, 'cover.caption is empty — the photograph runs without a caption')
  }
  if (cover.shot !== undefined && !toIsoDate(cover.shot)) {
    fail(file, 'cover.shot must be YYYY-MM-DD')
  }
}

/**
 * Where the story is. The map page plots `location` and nothing else, so an article without one
 * is invisible there however locatable it is — and for a long time almost none had one, because
 * the desk was told to omit coordinates it did not already know.
 *
 * `district` is the tell. An article that can name the district has a single site; naming the
 * point is then a lookup, not a guess, and `scripts/geocode.mjs` does it. So a district without
 * a location is treated as an unfinished article rather than a stylistic choice.
 *
 * The converse is not required: a citywide story — the Metropolitan Plan, a fleet tender — has
 * neither, and forcing a pin onto it would put a marker somewhere the story is not.
 */
function checkLocation(file, fm) {
  if (fm.location !== undefined) {
    const { lat, lng } = fm.location || {}
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      fail(file, 'location must be {lat: number, lng: number}')
    } else if (
      // Prague and some way past it. A marker beyond is a data-entry error, and the map page could
      // not show it.
      lat < BOUNDS.south || lat > BOUNDS.north ||
      lng < BOUNDS.west || lng > BOUNDS.east
    ) {
      fail(file, `location ${lat},${lng} falls outside Prague and the map we have of it`)
    }
    return
  }

  if (isNonEmptyString(fm.district)) {
    fail(
      file,
      `district "${fm.district}" names a place but location does not pin it — the article will be ` +
        'missing from the map. Look the site up: node scripts/geocode.mjs "<place>"'
    )
  }
}

/**
 * Pictures inside the body, which is the door the cover contract does not watch.
 *
 * `gatsby-remark-images` renders any `![alt](./file.jpg)` sitting beside the markdown, with no
 * frontmatter needed — which is convenient and is exactly how an uncredited third-party render
 * would reach the site while every rule about covers stayed green. So a body image carries the
 * same obligations a cover does, declared in `figures`, and this checks that:
 *
 *   - every picture in the prose is declared, and everything declared is used;
 *   - it exists beside the markdown, and its alt text describes it;
 *   - it says who made it, and a visualisation says where it was published;
 *   - the credit appears in the prose itself, because a declaration a reader never sees is not
 *     a credit — it is a record of one.
 */
/**
 * Is this credit visible in the prose?
 *
 * Not a string match, because Czech declines: a credit recorded as "Správa železnic" is written
 * in a sentence as "od Správy železnic", and demanding the nominative would force the desk to
 * write bad Czech to satisfy a checker. So each word of the credit has to appear in the body up
 * to its last couple of characters — enough to catch a credit that was never written down, loose
 * enough to let both languages read properly.
 */
function creditIsVisible(credit, body) {
  const fold = (value) =>
    value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const haystack = fold(body)
  return fold(credit)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2)
    .every((word) => haystack.includes(word.length >= 5 ? word.slice(0, -2) : word))
}

function checkFigures(file, fm, body, dir, exists) {
  const used = [...body.matchAll(/!\[([^\]]*)\]\(\.\/([^)\s]+)\)/g)].map((m) => ({
    alt: m[1],
    file: m[2],
  }))
  const declared = fm.figures

  if (declared !== undefined && !Array.isArray(declared)) {
    fail(file, 'figures must be an array of { file, credit, kind?, source? }')
    return
  }
  const entries = Array.isArray(declared) ? declared : []

  for (const entry of entries) {
    if (!entry || typeof entry !== 'object' || !isNonEmptyString(entry.file)) {
      fail(file, 'each figures entry needs a file')
      continue
    }
    if (!used.some((u) => u.file === entry.file)) {
      fail(file, `figures declares "${entry.file}" but the body never shows it`)
    }
    if (!isNonEmptyString(entry.credit)) {
      fail(file, `figures "${entry.file}" needs a credit — we publish no uncredited picture, in the body or on top of it`)
    } else if (!creditIsVisible(entry.credit, body)) {
      fail(
        file,
        `figures "${entry.file}" is credited to "${entry.credit}" in frontmatter, but that name ` +
          'never appears in the prose — a reader has to be able to see whose picture it is'
      )
    }
    const kind = entry.kind === undefined ? 'photo' : entry.kind
    if (!COVER_KINDS.includes(kind)) {
      fail(file, `figures "${entry.file}" kind "${entry.kind}" must be one of: ${COVER_KINDS.join(', ')}`)
    }
    if (kind !== 'photo' && !isHttpUrl(entry.source)) {
      fail(file, `figures "${entry.file}" is a ${kind} and needs source: the page it was drawn from or published on`)
    }
    if (kind === 'photo' && entry.source !== undefined) {
      fail(file, `figures "${entry.file}" is kind: photo, which means ours; source names where somebody else's picture came from`)
    }
  }

  for (const picture of used) {
    if (!entries.some((e) => e?.file === picture.file)) {
      fail(file, `the body shows "${picture.file}" but figures does not declare it — every picture says who made it`)
    }
    if (picture.alt.trim().length < MIN_ALT_CHARS) {
      fail(file, `![${picture.alt}](./${picture.file}) needs alt text describing the picture (${MIN_ALT_CHARS}+ chars)`)
    }
    if (!exists.has(picture.file)) {
      fail(file, `the body shows "${picture.file}", which is not in ${path.relative(ROOT, dir)}`)
    }
  }
}

/**
 * A picture or a frame that the reader's browser would fetch from somebody else, which the privacy page
 * says no article does. Links are fine: nothing loads until one is followed.
 */
const REMOTE_IMAGE = /!\[[^\]]*\]\(\s*<?(?:https?:)?\/\/[^)\s]*/i
const REMOTE_TAG = /<(?:img|iframe|script)\b[^>]*?\ssrc(?:set)?\s*=\s*["']?\s*(?:https?:)?\/\/[^"'\s>]*/i

function checkRemoteMedia(file, body) {
  for (const pattern of [REMOTE_IMAGE, REMOTE_TAG]) {
    const found = pattern.exec(body)
    if (found) fail(file, `"${found[0]}" would load from another domain, and the privacy page says that no article does`)
  }
}

/**
 * Cross-filing. `category` is the desk that owns the article — it decides the cover's colour and
 * motif, the map marker and the label, and each of those needs exactly one answer. `alsoIn` only
 * adds the article to another desk's feed, which is a question with more than one right answer.
 */
function checkAlsoIn(file, fm) {
  if (fm.alsoIn === undefined) return

  if (!Array.isArray(fm.alsoIn) || fm.alsoIn.some((key) => !isNonEmptyString(key))) {
    fail(file, 'alsoIn must be an array of category keys')
    return
  }
  for (const key of fm.alsoIn) {
    if (!CATEGORY_KEYS.includes(key)) {
      fail(file, `alsoIn "${key}" must be one of: ${CATEGORY_KEYS.join(', ')}`)
    }
    if (key === fm.category) {
      fail(file, `alsoIn lists "${key}", which is already the primary category`)
    }
  }
  if (new Set(fm.alsoIn).size !== fm.alsoIn.length) {
    fail(file, 'alsoIn contains a duplicate')
  }
}

const readDirs = async (dir) => {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name)
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

async function validatePosts() {
  const postsDir = path.join(ROOT, 'content/posts')
  const dirs = await readDirs(postsDir)
  const slugsSeen = new Map()
  let checked = 0

  for (const dirName of dirs.sort()) {
    const rel = `content/posts/${dirName}`

    const dirMatch = /^(\d{4}-\d{2}-\d{2})-(.+)$/.exec(dirName)
    if (!dirMatch) {
      fail(rel, 'directory must be named YYYY-MM-DD-slug')
      continue
    }
    const [, dirDate, dirSlug] = dirMatch

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(dirSlug)) {
      fail(rel, `slug "${dirSlug}" must be lowercase ASCII words separated by single hyphens`)
    }
    if (RESERVED.has(dirSlug)) {
      fail(rel, `slug "${dirSlug}" collides with a reserved route (category, page or system path)`)
    }
    if (slugsSeen.has(dirSlug)) {
      fail(rel, `slug "${dirSlug}" already used by ${slugsSeen.get(dirSlug)}`)
    } else {
      slugsSeen.set(dirSlug, rel)
    }

    const files = await fs.readdir(path.join(postsDir, dirName))
    const present = LOCALES.filter((locale) => files.includes(`index.${locale}.md`))
    const missing = LOCALES.filter((locale) => !present.includes(locale))
    if (missing.length) {
      fail(rel, `missing translation(s): ${missing.map((l) => `index.${l}.md`).join(', ')} — every post ships in both languages`)
    }

    const perLocale = {}
    for (const locale of present) {
      const file = `${rel}/index.${locale}.md`
      const raw = await fs.readFile(path.join(postsDir, dirName, `index.${locale}.md`), 'utf8')
      const { data: fm, content } = matter(raw)
      checked += 1
      perLocale[locale] = fm

      // --- required text ---
      if (!isNonEmptyString(fm.title)) fail(file, 'title is required')
      else if (fm.title.length > 140) warn(file, `title is ${fm.title.length} chars — headlines over ~110 wrap badly`)
      if (!isNonEmptyString(fm.dek)) fail(file, 'dek (standfirst) is required')

      // --- identity ---
      if (fm.slug !== dirSlug) fail(file, `frontmatter slug "${fm.slug}" must equal directory slug "${dirSlug}"`)
      if (fm.lang !== locale) fail(file, `frontmatter lang "${fm.lang}" must equal the filename locale "${locale}"`)

      // --- date ---
      const iso = toIsoDate(fm.date)
      if (!iso) {
        fail(file, 'date is required as YYYY-MM-DD')
      } else {
        if (iso !== dirDate) fail(file, `date ${iso} must equal the directory date prefix ${dirDate}`)
        // Tomorrow is allowed for timezone slack; anything beyond is a mistake.
        if (Date.parse(iso) > Date.now() + 36 * 3600 * 1000) fail(file, `date ${iso} is in the future`)
      }

      // --- taxonomy ---
      if (!CATEGORY_KEYS.includes(fm.category)) {
        fail(file, `category "${fm.category}" must be one of: ${CATEGORY_KEYS.join(', ')}`)
      }
      if (fm.tags !== undefined && (!Array.isArray(fm.tags) || fm.tags.some((tag) => !isNonEmptyString(tag)))) {
        fail(file, 'tags must be an array of non-empty strings')
      }
      checkAlsoIn(file, fm)

      // --- provenance: the one rule that must never be relaxed ---
      if (!Array.isArray(fm.sources) || fm.sources.length === 0) {
        fail(file, 'sources is required and must list at least one original')
      } else {
        fm.sources.forEach((source, i) => {
          if (!source || typeof source !== 'object') {
            fail(file, `sources[${i}] must be an object with url, title and publisher`)
            return
          }
          if (!isHttpUrl(source.url)) fail(file, `sources[${i}].url "${source.url}" is not a valid http(s) URL`)
          if (!isNonEmptyString(source.title)) fail(file, `sources[${i}].title is required`)
          if (!isNonEmptyString(source.publisher)) warn(file, `sources[${i}].publisher is empty`)
        })
      }
      if (fm.aiGenerated !== true) {
        fail(file, 'aiGenerated must be true — the disclosure is not optional')
      }

      // --- optional structured fields ---
      checkLocation(file, fm)
      await checkCover(file, fm, path.join(postsDir, dirName), content)

      // --- body ---
      const body = content.trim()
      checkFigures(file, fm, body, path.join(postsDir, dirName), new Set(files))
      checkRemoteMedia(file, body)
      if (body.length < MIN_BODY_CHARS) {
        fail(file, `body is ${body.length} chars — below the ${MIN_BODY_CHARS} minimum for a publishable article`)
      }
      for (const pattern of PLACEHOLDERS) {
        if (pattern.test(body)) fail(file, `body contains an unresolved placeholder (${pattern})`)
      }
      if (/^#\s/m.test(body)) {
        warn(file, 'body uses an H1 — the template renders the title, so start sections at H2')
      }
    }

    // --- cross-locale consistency ---
    if (present.length === LOCALES.length) {
      const [first, ...others] = LOCALES
      for (const locale of others) {
        const a = perLocale[first]
        const b = perLocale[locale]
        if (!a || !b) continue
        if (a.category !== b.category) {
          fail(rel, `category differs between locales: ${first}=${a.category} ${locale}=${b.category}`)
        }
        if (toIsoDate(a.date) !== toIsoDate(b.date)) {
          fail(rel, `date differs between locales: ${first}=${toIsoDate(a.date)} ${locale}=${toIsoDate(b.date)}`)
        }
        const desksA = [...(a.alsoIn || [])].sort().join('|')
        const desksB = [...(b.alsoIn || [])].sort().join('|')
        if (desksA !== desksB) {
          fail(rel, `alsoIn differs between locales: ${first}=[${desksA}] ${locale}=[${desksB}] — one article files under the same desks in both languages`)
        }
        const pinA = a.location ? `${a.location.lat},${a.location.lng}` : null
        const pinB = b.location ? `${b.location.lat},${b.location.lng}` : null
        if (pinA !== pinB) {
          fail(rel, `location differs between locales: ${first}=${pinA || 'none'} ${locale}=${pinB || 'none'} — one story, one place`)
        }
        if ((a.district || null) !== (b.district || null)) {
          fail(rel, 'district differs between locales — the address does not change with the language')
        }
        if ((a.cover?.photo || null) !== (b.cover?.photo || null)) {
          fail(rel, `cover.photo differs between locales: ${first}=${a.cover?.photo || 'none'} ${locale}=${b.cover?.photo || 'none'} — one photograph, described twice`)
        }
        if ((a.cover?.credit || null) !== (b.cover?.credit || null)) {
          fail(rel, 'cover.credit differs between locales — the photographer does not change with the language')
        }
        if ((a.cover?.figure || null) !== (b.cover?.figure || null)) {
          fail(rel, 'cover.figure differs between locales — one plate states one number')
        }
        if ((a.cover?.kind || null) !== (b.cover?.kind || null)) {
          fail(rel, `cover.kind differs between locales: ${first}=${a.cover?.kind || 'photo'} ${locale}=${b.cover?.kind || 'photo'} — one picture has one provenance in both languages`)
        }
        if ((a.cover?.source || null) !== (b.cover?.source || null)) {
          fail(rel, 'cover.source differs between locales — one picture came from one place')
        }
        const figs = (fm) =>
          (fm.figures || [])
            .map((f) => `${f?.file}|${f?.credit}|${f?.kind || 'photo'}|${f?.source || ''}`)
            .sort()
            .join(' ')
        if (figs(a) !== figs(b)) {
          fail(rel, 'figures differ between locales — one article shows the same pictures, credited the same way')
        }
        const urlsA = (a.sources || []).map((s) => s?.url).sort().join('|')
        const urlsB = (b.sources || []).map((s) => s?.url).sort().join('|')
        if (urlsA !== urlsB) {
          fail(rel, 'both locales must cite the same sources — they report the same facts')
        }
      }
    }
  }

  // Two pins on one day is a silent bug: the homepage takes the first and ignores the rest.
  const featuredByDate = new Map()
  for (const dirName of dirs) {
    const match = /^(\d{4}-\d{2}-\d{2})-/.exec(dirName)
    if (!match) continue
    try {
      const raw = await fs.readFile(path.join(postsDir, dirName, 'index.en.md'), 'utf8')
      const { data: fm } = matter(raw)
      if (fm.featured === true) {
        const list = featuredByDate.get(match[1]) || []
        list.push(dirName)
        featuredByDate.set(match[1], list)
      }
    } catch {
      /* missing locale already reported above */
    }
  }
  for (const [date, dirNames] of featuredByDate) {
    if (dirNames.length > 1) {
      fail(`content/posts (${date})`, `${dirNames.length} posts marked featured on one day — the homepage leads with one and silently ignores the rest: ${dirNames.join(', ')}`)
    }
  }

  return { dirs: dirs.length, files: checked, slugs: slugsSeen }
}

/**
 * Queued articles are validated to the same standard as published ones, minus the two rules that
 * only make sense once a release date exists. Catching a broken article here is the whole point:
 * by the time release.mjs moves it, nobody is looking.
 */
async function validateQueue(publishedSlugs) {
  const queueDir = path.join(ROOT, 'content/queue')
  const slugs = await readDirs(queueDir)

  for (const slug of slugs.sort()) {
    const rel = `content/queue/${slug}`

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      fail(rel, `slug "${slug}" must be lowercase ASCII words separated by single hyphens`)
    }
    if (RESERVED.has(slug)) {
      fail(rel, `slug "${slug}" collides with a reserved route`)
    }
    if (publishedSlugs.has(slug)) {
      fail(rel, `slug "${slug}" is already published at ${publishedSlugs.get(slug)}`)
    }

    const files = await fs.readdir(path.join(queueDir, slug))
    const missing = LOCALES.filter((locale) => !files.includes(`index.${locale}.md`))
    if (missing.length) {
      fail(rel, `missing translation(s): ${missing.map((l) => `index.${l}.md`).join(', ')}`)
    }

    for (const locale of LOCALES.filter((l) => files.includes(`index.${l}.md`))) {
      const file = `${rel}/index.${locale}.md`
      const { data: fm, content } = matter(
        await fs.readFile(path.join(queueDir, slug, `index.${locale}.md`), 'utf8')
      )

      if (!isNonEmptyString(fm.title)) fail(file, 'title is required')
      if (!isNonEmptyString(fm.dek)) fail(file, 'dek is required')
      if (fm.slug !== slug) fail(file, `frontmatter slug "${fm.slug}" must equal directory "${slug}"`)
      if (fm.lang !== locale) fail(file, `frontmatter lang "${fm.lang}" must equal "${locale}"`)
      if (!CATEGORY_KEYS.includes(fm.category)) {
        fail(file, `category "${fm.category}" must be one of: ${CATEGORY_KEYS.join(', ')}`)
      }
      if (fm.aiGenerated !== true) fail(file, 'aiGenerated must be true')
      checkAlsoIn(file, fm)
      checkLocation(file, fm)
      if (!Array.isArray(fm.sources) || fm.sources.length === 0) {
        fail(file, 'sources is required and must list at least one original')
      } else {
        fm.sources.forEach((source, i) => {
          if (!isHttpUrl(source?.url)) fail(file, `sources[${i}].url is not a valid http(s) URL`)
        })
      }

      await checkCover(file, fm, path.join(queueDir, slug), content)

      // The queue's own rule: a release date is assigned by release.mjs, not written by hand.
      if (!toIsoDate(fm.queuedAt)) {
        fail(file, 'queuedAt is required as YYYY-MM-DD — release.mjs turns it into the date')
      }
      if (fm.date !== undefined) {
        fail(file, 'queued articles must not carry a date; release.mjs assigns it on release')
      }

      const body = content.trim()
      checkFigures(file, fm, body, path.join(queueDir, slug), new Set(files))
      checkRemoteMedia(file, body)
      if (body.length < MIN_BODY_CHARS) {
        fail(file, `body is ${body.length} chars — below the ${MIN_BODY_CHARS} minimum`)
      }
      for (const pattern of PLACEHOLDERS) {
        if (pattern.test(body)) fail(file, `body contains an unresolved placeholder (${pattern})`)
      }
    }
  }

  return slugs.length
}

async function validatePages() {
  const pagesDir = path.join(ROOT, 'content/pages')
  const dirs = await readDirs(pagesDir)
  const known = new Set(STATIC_PAGES.map((page) => page.key))

  for (const key of known) {
    if (!dirs.includes(key)) fail(`content/pages/${key}`, 'declared in src/config/pages.js but missing')
  }

  for (const dirName of dirs) {
    const rel = `content/pages/${dirName}`
    if (!known.has(dirName)) {
      warn(rel, 'no entry in src/config/pages.js — it will not be routed')
      continue
    }
    const files = await fs.readdir(path.join(pagesDir, dirName))
    for (const locale of LOCALES) {
      if (!files.includes(`index.${locale}.md`)) {
        fail(rel, `missing index.${locale}.md`)
        continue
      }
      const raw = await fs.readFile(path.join(pagesDir, dirName, `index.${locale}.md`), 'utf8')
      const { data: fm } = matter(raw)
      if (!isNonEmptyString(fm.title)) fail(`${rel}/index.${locale}.md`, 'title is required')
    }
  }

  return dirs.length
}

/**
 * The UI text in src/i18n/ui.js. A key missing from one language would show the Czech text on the
 * English site, and a key missing from both would show the key itself. Neither fails a build.
 */
async function validateStrings() {
  const file = 'src/i18n/ui.js'
  const keys = new Set(LOCALES.flatMap((locale) => Object.keys(STRINGS[locale])))
  for (const key of keys) {
    for (const locale of LOCALES) {
      if (!isNonEmptyString(STRINGS[locale][key])) fail(file, `'${key}' has no ${locale} text`)
    }
  }

  const src = path.join(ROOT, 'src')
  const sources = (await fs.readdir(src, { recursive: true })).filter(
    (name) => /\.jsx?$/.test(name) && path.join('src', name) !== path.normalize(file)
  )
  const code = await Promise.all(sources.map((name) => fs.readFile(path.join(src, name), 'utf8')))
  // What t() is given, and every other quoted 'section.name' of a section the UI text has: some keys
  // reach t() through a variable. Backticks are left out, because comments use them for code.
  const sections = new Set([...keys].map((key) => key.split('.')[0]))
  const used = new Set()
  code.forEach((text, i) => {
    const given = [...text.matchAll(/\bt\([^,()]+,\s*(['"])(.+?)\1/g)].map((match) => match[2])
    const quoted = [...text.matchAll(/(['"])((\w+)\.\w+)\1/g)].filter((match) => sections.has(match[3])).map((match) => match[2])
    for (const key of new Set([...given, ...quoted])) {
      used.add(key)
      if (!keys.has(key)) fail(`src/${sources[i]}`, `'${key}' is not in ${file}`)
    }
  })
  for (const key of keys) if (!used.has(key)) warn(file, `'${key}' is not used anywhere`)

  return keys.size
}

/** The code that renders the site names no address outside CODE_HOSTS. */
async function validateHosts() {
  const files = (await fs.readdir(path.join(ROOT, 'src'), { recursive: true }))
    .map((name) => path.join('src', name))
    .concat((await fs.readdir(ROOT)).filter((name) => /^(gatsby-.+|tailwind\.config)\.js$/.test(name)))
    .filter((name) => /\.([cm]?jsx?|css)$/.test(name))
  for (const file of files) {
    const text = await fs.readFile(path.join(ROOT, file), 'utf8')
    // With a scheme anywhere, or without one where a string or a CSS url() opens.
    for (const [, host] of text.matchAll(/(?:https?:|['"`(])\/\/([^/\s'"`)]+)/gi)) {
      if (!CODE_HOSTS.has(host.toLowerCase())) fail(file, `names ${host}: the privacy page says nothing loads from there (CODE_HOSTS)`)
    }
  }
}

/** Optional network pass — off by default so the gate stays fast and offline-safe. */
async function checkLinks() {
  const postsDir = path.join(ROOT, 'content/posts')
  const dirs = await readDirs(postsDir)
  const urls = new Set()

  for (const dirName of dirs) {
    for (const locale of LOCALES) {
      const file = path.join(postsDir, dirName, `index.${locale}.md`)
      try {
        const { data: fm } = matter(await fs.readFile(file, 'utf8'))
        for (const source of fm.sources || []) {
          if (isHttpUrl(source?.url)) urls.add(source.url)
        }
      } catch {
        /* missing locale already reported */
      }
    }
  }

  const results = await Promise.allSettled(
    [...urls].map(async (url) => {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 15000)
      try {
        const response = await fetch(url, {
          method: 'HEAD',
          redirect: 'follow',
          signal: controller.signal,
          headers: { 'User-Agent': 'PragueInsiderBot/1.0 (+https://www.pragueinsider.cz/)' },
        })
        // Some CMSes reject HEAD outright; that is not a dead link.
        if (!response.ok && response.status !== 405 && response.status !== 403) {
          warn('sources', `${url} → HTTP ${response.status}`)
        }
      } finally {
        clearTimeout(timer)
      }
    })
  )

  results.forEach((result, i) => {
    if (result.status === 'rejected') warn('sources', `${[...urls][i]} → ${result.reason?.message || 'unreachable'}`)
  })

  return urls.size
}

async function main() {
  const args = process.argv.slice(2)
  const quiet = args.includes('--quiet')

  const posts = await validatePosts()
  const queueCount = await validateQueue(posts.slugs)
  const pageCount = await validatePages()
  const stringCount = await validateStrings()
  await validateHosts()
  let linkCount = 0
  if (args.includes('--check-links')) linkCount = await checkLinks()

  if (!quiet) {
    console.log(
      `Checked ${posts.dirs} post(s) / ${posts.files} file(s), ${queueCount} queued, ${pageCount} standing page(s), ${stringCount} UI string(s)` +
        (linkCount ? `, ${linkCount} source link(s)` : '')
    )
  }

  if (notes.length) {
    console.log(`\n${notes.length} warning(s):`)
    for (const note of notes) console.log(`  ~ ${note.file}: ${note.message}`)
  }

  if (problems.length) {
    console.error(`\n${problems.length} error(s):`)
    for (const problem of problems) console.error(`  ✗ ${problem.file}: ${problem.message}`)
    console.error('\nNothing is publishable until these are fixed.')
    process.exitCode = 1
    return
  }

  if (!quiet) console.log('\nAll checks passed.')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

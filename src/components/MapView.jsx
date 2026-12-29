import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import * as maplibregl from 'maplibre-gl'
import { Protocol } from 'pmtiles'
import { Link } from 'gatsby'
import Icon from './Icon'
import { t } from '../i18n/ui'
import { getCategory, CATEGORIES } from '../config/categories'
import { BOUNDS, FAR_BOUNDS, CREDITS, HANDOVER_ZOOM } from '../config/basemap'
import { mapStyle } from '../lib/mapstyle'
import { CATEGORY_ACCENT } from '../lib/cover'
import { postPath } from '../lib/paths'
import { formatDate } from '../lib/format'

/**
 * Client-only, imported lazily by src/templates/map.jsx after mount: MapLibre is a megabyte of script
 * that nothing else on the site needs, and it wants a browser around it.
 *
 * The map is MapLibre's; the markers' look, the popups' content, the buttons and the credit are ours,
 * so that all of it speaks the page's language and keeps to the design system's shapes.
 */

// MapLibre runs its worker from a file of its own, which it looks for beside its own script, where a
// bundler does not leave it. Named like this, webpack copies the file into the build and fills in the
// address. It has to stay literally this expression.
maplibregl.setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).href)
maplibregl.addProtocol('pmtiles', new Protocol().tile)

const PRAGUE_CENTER = [14.4378, 50.0755]
/** MapLibre counts zoom in 512 px tiles: its 11 shows what a map of 256 px tiles calls 12. */
const ZOOM = 11
const MAX_ZOOM = 17
/** The whole city on a phone, and still room around it to move the map until a popup fits. */
const MIN_ZOOM = 9.5

/** What the file on show at this zoom covers, which the map is kept to: nobody can pan into nothing. */
const boundsAt = (zoom) => {
  const { west, south, east, north } = zoom < HANDOVER_ZOOM ? FAR_BOUNDS : BOUNDS
  return [west, south, east, north]
}

/** What a marker's popup keeps clear of the map's edges. */
const MARGIN = 12
/** From the middle of a marker to its edge, and to its popup. */
const MARKER = { half: 12, offset: 14 }

/**
 * One marker per place, with every article about it. Two markers on one point would leave the lower
 * one out of anybody's reach. North to south, so that a marker overlaps the one behind it.
 */
const placesOf = (posts) => {
  const places = new Map()
  for (const post of posts) {
    const { lat, lng } = post.location
    const key = `${lat},${lng}`
    if (!places.has(key)) places.set(key, { key, at: [lng, lat], posts: [] })
    places.get(key).posts.push(post)
  }
  return [...places.values()].sort((a, b) => b.at[1] - a.at[1])
}

/**
 * Square, not the usual teardrop. The button is larger than the square, to be easy to hit. The one
 * whose popup is open stands in front with a dark edge, because markers crowd in the centre.
 */
const markerButton = ({ posts }, locale) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'group w-6 h-6 p-1 block cursor-pointer aria-expanded:z-10'
  button.setAttribute(
    'aria-label',
    new Intl.ListFormat(locale, { type: 'conjunction' }).format(posts.map((post) => post.title))
  )
  const square = document.createElement('span')
  square.className = 'block w-4 h-4 ring-[3px] ring-surface/90 group-aria-expanded:ring-primary'
  square.style.background = CATEGORY_ACCENT[posts[0].category] || '#42362b'
  button.setAttribute('aria-expanded', 'false')
  button.append(square)
  return button
}

/** Moves the map just far enough for the whole popup to be on it, and the marker it belongs to. */
const bringIntoView = (map, popup) => {
  const frame = map.getContainer().getBoundingClientRect()
  const box = popup.getElement().getBoundingClientRect()
  const { x, y } = map.project(popup.getLngLat())
  const over = (low, high, pin, room) =>
    Math.min(0, Math.min(low, pin - MARKER.half) - MARGIN) || Math.max(0, Math.max(high, pin + MARKER.half) - room + MARGIN)
  const by = [
    over(box.left - frame.left, box.right - frame.left, x, frame.width),
    over(box.top - frame.top, box.bottom - frame.top, y, frame.height),
  ]
  if (by[0] || by[1]) map.panBy(by)
}

/**
 * Moves the map to a marker that the keyboard has reached and the reader cannot see, because it is off
 * the map or under one of our controls.
 */
const uncover = (map, at) => {
  // An earlier move may be under way, and would carry a marker that is in view now out of it again.
  map.stop()
  const frame = map.getContainer()
  const { left, top } = frame.getBoundingClientRect()
  const { x, y } = map.project(at)
  const { half } = MARKER
  const inside = x >= half && y >= half && x <= frame.clientWidth - half && y <= frame.clientHeight - half
  const covered = [...frame.parentElement.querySelectorAll('[data-over-map]')].some((control) => {
    const box = control.getBoundingClientRect()
    return left + x + half > box.left && left + x - half < box.right && top + y + half > box.top && top + y - half < box.bottom
  })
  if (!inside || covered) map.panTo(at)
}

/** "3 články", "5 článků", "3 articles". Only for more than one. */
const articleCount = (count, locale) =>
  `${count} ${t(locale, new Intl.PluralRules(locale).select(count) === 'few' ? 'map.articlesFew' : 'map.articlesMany')}`

const MapView = ({ locale, posts, onUnavailable }) => {
  const container = useRef(null)
  const [map, setMap] = useState(null)
  const [noBackground, setNoBackground] = useState(false)
  const [openKey, setOpenKey] = useState(null)
  const [popupContent] = useState(() => document.createElement('div'))
  const [scrolls, setScrolls] = useState(false)
  const scroller = useRef(null)
  const buttons = useRef(new Map())
  const openedByKey = useRef(false)

  const places = useMemo(() => placesOf(posts), [posts])
  const open = places.find((place) => place.key === openKey) || null
  const count = open?.posts.length > 1 ? articleCount(open.posts.length, locale) : undefined

  useEffect(() => {
    let created
    try {
      created = new maplibregl.Map({
        container: container.current,
        style: mapStyle(locale),
        center: PRAGUE_CENTER,
        zoom: ZOOM,
        minZoom: MIN_ZOOM,
        maxZoom: MAX_ZOOM,
        maxBounds: boundsAt(ZOOM),
        // The page scrolls past the map instead of getting stuck in it.
        scrollZoom: false,
        // North up and flat, whatever two fingers or the arrow keys do.
        dragRotate: false,
        touchPitch: false,
        maxPitch: 0,
        attributionControl: false,
        locale: { 'Map.Title': t(locale, 'map.title') },
      })
    } catch (error) {
      console.error('[prague-insider] there is no map', error)
      onUnavailable()
      return undefined
    }
    created.touchZoomRotate.disableRotation()
    created.keyboard.disableRotation()
    let closeUp = ZOOM >= HANDOVER_ZOOM
    created.on('zoom', () => {
      const now = created.getZoom() >= HANDOVER_ZOOM
      if (now === closeUp) return
      closeUp = now
      created.setMaxBounds(boundsAt(created.getZoom()))
    })
    // One tile that fails leaves a gap in the map, which is no reason to say that there is none. Each
    // file is the whole background in its own zooms, so it is the one on show that counts.
    const failed = new Set()
    const loaded = new Set()
    const checkBackground = () => {
      const shown = created.getZoom() < HANDOVER_ZOOM ? 'far' : 'near'
      setNoBackground(failed.has(shown) && !loaded.has(shown))
    }
    created.on('error', ({ error, sourceId }) => {
      console.error('[prague-insider] map', error)
      if (/^Worker failed to load/.test(error?.message)) onUnavailable()
      if (!sourceId) return
      failed.add(sourceId)
      // MapLibre says that it is idle only after a frame, and a file that cannot be opened draws none.
      created.triggerRepaint()
    })
    created.on('data', ({ sourceId, tile }) => {
      if (tile?.state !== 'loaded' || loaded.has(sourceId)) return
      loaded.add(sourceId)
      checkBackground()
    })
    created.on('idle', checkBackground)
    setMap(created)
    return () => {
      created.remove()
      setMap(null)
    }
  }, [locale, onUnavailable])

  useEffect(() => {
    if (!map) return undefined
    const markers = places.map((place) => {
      const element = markerButton(place, locale)
      element.addEventListener('click', (event) => {
        // The map closes the open popup on any click it hears of.
        event.stopPropagation()
        openedByKey.current = event.detail === 0
        setOpenKey((key) => (key === place.key ? null : place.key))
      })
      element.addEventListener('focus', () => {
        // Not after a click: whoever clicked it can see it, and the map would move under the pointer.
        if (element.matches(':focus-visible')) uncover(map, place.at)
      })
      buttons.current.set(place.key, element)
      return new maplibregl.Marker({ element }).setLngLat(place.at).addTo(map)
    })
    return () => {
      markers.forEach((marker) => marker.remove())
      buttons.current.clear()
    }
  }, [map, places, locale])

  useEffect(() => {
    if (!map || !open) return undefined
    // Its content is there by now, drawn by the portal below.
    const popup = new maplibregl.Popup({ offset: MARKER.offset, maxWidth: '300px', focusAfterOpen: false, closeButton: false })
      .setLngLat(open.at)
      .setDOMContent(popupContent)
      .addTo(map)
    setScrolls(scroller.current.scrollHeight > scroller.current.clientHeight)
    bringIntoView(map, popup)
    // MapLibre would move focus as well, but with the ring that is for a keyboard after a mouse too.
    popupContent.querySelector('a')?.focus({ preventScroll: true, focusVisible: openedByKey.current })
    const button = buttons.current.get(open.key)
    button?.setAttribute('aria-expanded', 'true')

    // A click on the map closes it too. The focus is then on the map, where the reader put it.
    const close = () => setOpenKey((key) => (key === open.key ? null : key))
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      if (popupContent.contains(document.activeElement)) button?.focus()
      close()
    }
    popup.on('close', close)
    const frame = map.getContainer()
    frame.addEventListener('keydown', onKeyDown)
    return () => {
      frame.removeEventListener('keydown', onKeyDown)
      button?.setAttribute('aria-expanded', 'false')
      popup.off('close', close)
      popup.remove()
    }
  }, [map, open, popupContent])

  /** The popup's own button. The focus leaves before the popup does, or it would be lost with it. */
  const closeOpen = (event) => {
    const byKey = event.detail === 0
    buttons.current.get(openKey)?.focus({ focusVisible: byKey, preventScroll: !byKey })
    setOpenKey(null)
  }

  return (
    <div className="relative border border-tertiary/40" style={{ '--map-height': 'max(60vh, 420px)' }}>
      <a
        href="#map-articles"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-20 focus:bg-primary focus:text-on-primary focus:px-3 focus:py-2 text-label-caps font-label-caps"
      >
        {t(locale, 'map.skip')}
      </a>
      <div data-over-map className="absolute left-3 top-3 z-10 flex flex-col border border-tertiary/40 bg-surface divide-y divide-tertiary/40">
        {[
          ['plus', 'map.zoomIn', () => map?.zoomIn()],
          ['minus', 'map.zoomOut', () => map?.zoomOut()],
        ].map(([icon, label, zoom]) => (
          <button
            key={icon}
            type="button"
            onClick={zoom}
            aria-label={t(locale, label)}
            className="w-10 h-10 flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors"
          >
            <Icon name={icon} />
          </button>
        ))}
      </div>

      <div ref={container} className="w-full h-[var(--map-height)]" />

      {noBackground ? (
        <p data-over-map role="status" className="absolute left-16 right-3 top-3 z-10 bg-surface border border-tertiary/40 px-3 py-2 text-caption font-caption text-on-surface-variant">
          {t(locale, 'map.noBackground')}
        </p>
      ) : null}

      <p data-over-map className="absolute right-0 bottom-0 z-10 bg-surface/90 px-2 py-1 text-caption font-caption text-on-surface-variant">
        {CREDITS.map(({ name, href }, i) => (
          <React.Fragment key={href}>
            {i ? ' · ' : null}
            <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">
              {name}
            </a>
          </React.Fragment>
        ))}
      </p>

      {createPortal(
        open ? (
          // As tall as the map allows with the marker on it as well: MARGIN twice, and the marker.
          <div key={open.key} className="relative flex flex-col max-h-[calc(var(--map-height)-3.5rem)]">
            {count ? (
              <p className="shrink-0 border-b border-outline-variant pl-4 pr-10 py-2 text-label-caps font-label-caps text-primary">
                {count}
              </p>
            ) : null}
            <div
              ref={scroller}
              tabIndex={scrolls ? 0 : undefined}
              role={count && 'group'}
              aria-label={count}
              className="overflow-y-auto overscroll-contain focus-visible:-outline-offset-2"
            >
              <ul className={`space-y-4 pl-4 pt-4 ${count ? 'pr-4' : 'pr-10'}`}>
                {open.posts.map((post) => {
                  const category = getCategory(post.category)
                  return (
                    <li key={post.slug}>
                      <span className="text-label-caps font-label-caps text-on-surface-variant block">
                        {category ? category.label[locale] : post.category} · {formatDate(post.date, locale)}
                      </span>
                      <Link
                        to={postPath(locale, post.slug)}
                        className="text-body-md font-body-md font-bold text-primary hover:text-brick-accent block mt-1"
                      >
                        {post.title}
                      </Link>
                      {post.district ? (
                        <span className="text-caption font-caption text-on-surface-variant block mt-1">{post.district}</span>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
              {/* Fades what is cut off at the bottom, because most systems hide the scrollbar. Below the
                  last article there is nothing under it, and it is the space that ends the list. */}
              <div className="sticky bottom-0 h-6 bg-gradient-to-t from-surface from-25% to-surface/0 pointer-events-none" />
            </div>
            <button
              type="button"
              onClick={closeOpen}
              aria-label={t(locale, 'map.closePopup')}
              className="absolute right-0 top-0 w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-primary"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        ) : null,
        popupContent
      )}
    </div>
  )
}

export const MapLegend = ({ locale }) => (
  <ul className="flex flex-wrap gap-4 mt-stack-md">
    {CATEGORIES.map((category) => (
      <li key={category.key} className="flex items-center gap-2">
        <span
          className="w-3 h-3 inline-block"
          style={{ background: CATEGORY_ACCENT[category.key] }}
          aria-hidden="true"
        />
        <span className="text-label-caps font-label-caps text-on-surface-variant">
          {category.label[locale]}
        </span>
      </li>
    ))}
  </ul>
)

export default MapView

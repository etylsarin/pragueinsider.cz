import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import * as maplibregl from 'maplibre-gl'
import { Protocol } from 'pmtiles'
import { Link } from 'gatsby'
import Icon from './Icon'
import { t } from '../i18n/ui'
import { getCategory, CATEGORIES } from '../config/categories'
import { BOUNDS, CREDITS } from '../config/basemap'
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

/** What a marker's popup keeps clear of the map's edges. */
const MARGIN = 12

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

/** Moves the map just far enough for the whole popup to be on it. */
const bringIntoView = (map, popup) => {
  const frame = map.getContainer().getBoundingClientRect()
  const box = popup.getElement().getBoundingClientRect()
  const over = (low, high, from, to) => Math.min(0, low - from - MARGIN) || Math.max(0, high - to + MARGIN)
  const by = [over(box.left, box.right, frame.left, frame.right), over(box.top, box.bottom, frame.top, frame.bottom)]
  if (by[0] || by[1]) map.panBy(by)
}

const MapView = ({ locale, posts }) => {
  const container = useRef(null)
  const [map, setMap] = useState(null)
  const [trouble, setTrouble] = useState(null)
  const [openKey, setOpenKey] = useState(null)
  const [popupContent] = useState(() => document.createElement('div'))
  const buttons = useRef(new Map())
  const openedByKey = useRef(false)

  const places = useMemo(() => placesOf(posts), [posts])
  const open = places.find((place) => place.key === openKey) || null

  useEffect(() => {
    let created
    try {
      created = new maplibregl.Map({
        container: container.current,
        style: mapStyle(locale),
        center: PRAGUE_CENTER,
        zoom: ZOOM,
        maxZoom: MAX_ZOOM,
        maxBounds: [BOUNDS.west, BOUNDS.south, BOUNDS.east, BOUNDS.north],
        // The page scrolls past the map instead of getting stuck in it.
        scrollZoom: false,
        // North up and flat, whatever two fingers or the arrow keys do.
        dragRotate: false,
        touchPitch: false,
        maxPitch: 0,
        attributionControl: false,
        locale: { 'Map.Title': t(locale, 'map.title'), 'Popup.Close': t(locale, 'map.closePopup') },
      })
    } catch (error) {
      console.error('[prague-insider] there is no map', error)
      setTrouble('map.unavailable')
      return undefined
    }
    created.touchZoomRotate.disableRotation()
    created.keyboard.disableRotation()
    created.on('error', ({ error, sourceId }) => {
      console.error('[prague-insider] map', error)
      if (/^Worker failed to load/.test(error?.message)) setTrouble('map.unavailable')
      else if (sourceId) setTrouble((earlier) => earlier || 'map.noBackground')
    })
    setMap(created)
    return () => {
      created.remove()
      setMap(null)
    }
  }, [locale])

  useEffect(() => {
    if (!map) return undefined
    const markers = places.map((place) => {
      const element = markerButton(place, locale)
      element.addEventListener('click', (event) => {
        // The map closes the open popup on any click it hears of.
        event.stopPropagation()
        openedByKey.current = event.detail === 0
        setOpenKey(place.key)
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
    const popup = new maplibregl.Popup({ offset: 14, maxWidth: '300px', focusAfterOpen: false })
      .setLngLat(open.at)
      .setDOMContent(popupContent)
      .addTo(map)
    bringIntoView(map, popup)
    // MapLibre would move focus as well, but with the ring that is for a keyboard after a mouse too.
    popupContent.querySelector('a')?.focus({ preventScroll: true, focusVisible: openedByKey.current })
    const button = buttons.current.get(open.key)
    button?.setAttribute('aria-expanded', 'true')

    const close = () => {
      const hadFocus = popup.getElement()?.contains(document.activeElement)
      setOpenKey((key) => (key === open.key ? null : key))
      if (hadFocus) button?.focus()
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close()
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

  if (trouble === 'map.unavailable') {
    return (
      <div className="w-full h-[60vh] min-h-[420px] border border-tertiary/40 bg-surface-container flex items-center justify-center p-6">
        <p role="status" className="text-body-lg font-body-lg text-on-surface-variant max-w-md text-center">
          {t(locale, trouble)}
        </p>
      </div>
    )
  }

  return (
    <div className="relative border border-tertiary/40">
      <a
        href="#map-articles"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-20 focus:bg-primary focus:text-on-primary focus:px-3 focus:py-2 text-label-caps font-label-caps"
      >
        {t(locale, 'map.skip')}
      </a>
      <div className="absolute left-3 top-3 z-10 flex flex-col border border-tertiary/40 bg-surface divide-y divide-tertiary/40">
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

      <div ref={container} className="w-full h-[60vh] min-h-[420px]" />

      {trouble ? (
        <p role="status" className="absolute left-16 right-3 top-3 z-10 bg-surface border border-tertiary/40 px-3 py-2 text-caption font-caption text-on-surface-variant">
          {t(locale, trouble)}
        </p>
      ) : null}

      <p className="absolute right-0 bottom-0 z-10 bg-surface/90 px-2 py-1 text-caption font-caption text-on-surface-variant">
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
          <ul className="max-h-60 overflow-y-auto p-4 pr-8 space-y-4">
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

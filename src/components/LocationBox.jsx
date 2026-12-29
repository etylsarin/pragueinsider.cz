import React from 'react'
import { Link } from 'gatsby'
import Icon from './Icon'
import { t } from '../i18n/ui'
import { mapPath } from '../lib/paths'
import { CATEGORY_ACCENT } from '../lib/cover'
import { CREDITS, PALETTE } from '../config/basemap'

/** Lettering on the map: its colour, and the ground its outline stands it off from. */
const LETTERING = {
  street: { className: 'fill-on-surface-variant', ground: PALETTE.road },
  station: { className: 'fill-primary', ground: PALETTE.road },
  place: { className: 'fill-surface-tint', ground: PALETTE.road },
  water: { className: 'fill-on-secondary-fixed-variant', ground: PALETTE.water },
  green: { fill: CATEGORY_ACCENT['public-space'], ground: PALETTE.green },
}

/**
 * Sidebar locator: a real map of the actual site, drawn while the site is built (src/lib/staticmap.js).
 *
 * Static on purpose. The point of this panel is "where is this", answered in one glance, and a
 * reader who wants to pan and zoom is one click from the map page that does. Static also means the
 * locator survives with JavaScript off, and that an article asks no other domain for anything.
 *
 * The drawing is a file without a word in it. The names are text in this <svg>, over it, because a
 * picture cannot use the page's fonts. One <svg> for all of it, since the sidebar is a different
 * width on every breakpoint: `slice` scales the whole to whatever box it lands in, and the names,
 * the marker and the scale bar stay where they belong.
 *
 * `map` is null for a place our map does not reach, and in a build that could not fetch it. The
 * panel then keeps the words.
 */

const LocationBox = ({ locale, map, location, district, category }) => {
  const accent = CATEGORY_ACCENT[category] || '#B33939'

  return (
    <div className="bg-surface-container-low p-6 border border-tertiary/20">
      <h2 className="text-label-caps font-label-caps text-primary mb-4 flex items-center gap-2">
        <Icon name="map" size={16} />
        {t(locale, 'article.location')}
      </h2>

      {map ? (
        <>
          <Link
            to={mapPath(locale)}
            className="group block w-full aspect-[4/3] bg-surface-container border border-tertiary/40 relative overflow-hidden"
            aria-label={t(locale, 'map.title')}
          >
            <svg
              viewBox={`0 0 ${map.width} ${map.height}`}
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full"
              role="img"
              aria-label={`${district || t(locale, 'map.title')} — ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
            >
              <image href={map.src} width={map.width} height={map.height} />

              <g className="font-caption font-medium" fontSize="13" textAnchor="middle" strokeWidth="3" strokeLinejoin="round">
                {map.labels.map((label) => {
                  const { ground, ...ink } = LETTERING[label.kind]
                  return (
                    <React.Fragment key={label.name}>
                      {label.dot ? (
                        <rect
                          x={label.dot.x - 3}
                          y={label.dot.y - 3}
                          width="6"
                          height="6"
                          className="fill-primary stroke-surface"
                          strokeWidth="1.5"
                        />
                      ) : null}
                      <text
                        transform={`translate(${label.x} ${label.y}) rotate(${label.angle})`}
                        dy="0.35em"
                        stroke={ground}
                        paintOrder="stroke"
                        {...ink}
                      >
                        {label.name}
                      </text>
                    </React.Fragment>
                  )
                })}
              </g>

              {/* Same marker as the map page: a square in the desk's colour, ringed so it reads on
                  whatever is underneath it. */}
              <rect
                x={map.pin.x - 7}
                y={map.pin.y - 7}
                width="14"
                height="14"
                fill={accent}
                stroke="#fcf9f8"
                strokeWidth="3"
              />

              {/* A scale bar is what separates a map from a picture of one. */}
              <g transform={`translate(12 ${map.height - 14})`}>
                <rect x="-5" y="-17" width={map.scale.pixels + 10} height="27" fill="#fcf9f8" opacity="0.85" />
                <path
                  d={`M0 0 v-7 M0 -3.5 H${map.scale.pixels} M${map.scale.pixels} 0 v-7`}
                  stroke="#42362b"
                  strokeWidth="1.5"
                  fill="none"
                />
                <text x="0" y="8" fill="#42362b" fontSize="11" className="font-label-caps">
                  {map.scale.label}
                </text>
              </g>
            </svg>
            <span className="absolute inset-0 bg-primary/0 group-hover:bg-primary/[0.06] transition-colors" />
          </Link>

          <p className="text-caption font-caption text-on-surface-variant mt-2">
            {CREDITS.map(({ name, href }, i) => (
              <React.Fragment key={href}>
                {i ? ' · ' : null}
                <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">
                  {name}
                </a>
              </React.Fragment>
            ))}
          </p>
        </>
      ) : null}

      {district ? <p className="text-body-md font-body-md text-primary mt-4">{district}</p> : null}
      <p className="text-label-caps font-label-caps text-on-surface-variant mt-1">
        {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
      </p>
      <Link
        to={mapPath(locale)}
        className="text-label-caps font-label-caps text-secondary hover:underline underline-offset-2 mt-3 inline-flex items-center gap-1"
      >
        {t(locale, 'map.title')}
        <Icon name="arrowRight" size={14} />
      </Link>
    </div>
  )
}

export default LocationBox

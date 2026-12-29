const { layers, namedFlavor } = require('@protomaps/basemaps')
const { NEAR_URL, FAR_URL, ASSETS_URL, HANDOVER_ZOOM, PALETTE } = require('../config/basemap')

/**
 * The interactive map's style: Protomaps' own layers in the colours the drawn maps use.
 *
 * Browser only. src/lib/basemap.js draws the same tiles in Node.
 */

const { land, green, water, yard, building, road, casingPale: casing, rail } = PALETTE

/** Protomaps tells a dozen kinds of ground apart by colour. Here they are what the drawn maps have. */
const FLAVOR = {
  ...namedFlavor('light'),
  background: land,
  earth: land,
  ...Object.fromEntries(['park_a', 'park_b', 'wood_a', 'wood_b', 'scrub_a', 'scrub_b', 'zoo'].map((kind) => [kind, green])),
  ...Object.fromEntries(['hospital', 'industrial', 'school', 'aerodrome', 'military'].map((kind) => [kind, yard])),
  ...Object.fromEntries(['pedestrian', 'sand', 'beach', 'glacier'].map((kind) => [kind, land])),
  water,
  runway: road,
  buildings: building,
  highway: road,
  major: road,
  minor_a: road,
  minor_b: road,
  link: road,
  other: road,
  minor_service: road,
  highway_casing_early: casing,
  highway_casing_late: casing,
  major_casing_early: casing,
  major_casing_late: casing,
  minor_casing: casing,
  minor_service_casing: casing,
  link_casing: casing,
  railway: rail,
  roads_label_minor: '#6a5c4f', // surface-tint
  roads_label_minor_halo: road,
  roads_label_major: '#6a5c4f',
  roads_label_major_halo: road,
  subplace_label: '#6a5c4f',
  subplace_label_halo: land,
  city_label: '#42362b', // primary
  city_label_halo: land,
  ocean_label: '#004a79', // on-secondary-fixed-variant
}

/**
 * Left out: the icon of every shop, which nobody could tell from a marker, and house numbers.
 */
const OMITTED = ['pois', 'address_label']

const layersOf = (source, locale) => layers(source, FLAVOR, { lang: locale }).filter((layer) => !OMITTED.includes(layer.id))

/** Each file is drawn in its own zooms: a layer shows while minzoom <= zoom < maxzoom. */
const mapStyle = (locale) => ({
  version: 8,
  glyphs: `${ASSETS_URL}/fonts/{fontstack}/{range}.pbf`,
  sprite: `${ASSETS_URL}/sprites/v4/light`,
  sources: {
    far: { type: 'vector', url: `pmtiles://${FAR_URL}` },
    near: { type: 'vector', url: `pmtiles://${NEAR_URL}` },
  },
  layers: [
    ...layersOf('far', locale).map((layer) => ({
      ...layer,
      id: `far-${layer.id}`,
      maxzoom: Math.min(layer.maxzoom ?? 24, HANDOVER_ZOOM),
    })),
    ...layersOf('near', locale).map((layer) => ({ ...layer, minzoom: Math.max(layer.minzoom ?? 0, HANDOVER_ZOOM) })),
  ],
})

module.exports = { mapStyle }

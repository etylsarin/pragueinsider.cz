# Prague Insider

A bilingual (Czech/English) publication about architecture, development, public space, transport and
planning in Prague. Articles are written each morning by an AI editorial desk from named Czech
sources, stored as markdown in this repo, and deployed to
[www.pragueinsider.cz](https://www.pragueinsider.cz) by GitHub Actions.

How that process works, and what it does and does not promise, is documented publicly at
[/editorialni-standardy/](https://www.pragueinsider.cz/editorialni-standardy/) — that page is the
contract, not marketing.

## Quick start

```bash
npm install
npm run develop        # http://localhost:8000
npm run build          # static site into public/
```

## The daily cycle

```bash
npm run ingest         # scan sources → data/digest.json
# ...the desk reads the digest, fetches originals, writes markdown...
node scripts/geocode.mjs "<place>"  # resolve a Prague place to a pin for `location`
node scripts/mark-covered.mjs   # record what was cited, so tomorrow's scan skips it
node scripts/release.mjs        # move up to 3 queued articles into content/posts
npm run validate       # publication gate
npm run build          # must pass before committing
```

**Writing and publishing are separate.** The desk writes every story that clears the editorial bar
into `content/queue/`. `release.mjs` moves the oldest into `content/posts/` and stamps the date: at
most three a day, never two from one desk, and none when nothing is queued. A strong Monday is
banked rather than discarded. A story the desk passes over is not lost either: `mark-covered.mjs`
marks only the sources an article cites, so everything else comes back in the next day's digest
until it ages out of the scan window.

The desk step is driven by [`.claude/skills/daily-scan/SKILL.md`](.claude/skills/daily-scan/SKILL.md),
so a scheduled cloud agent and a local `/daily-scan` run identical instructions.

### Scanning by hand

```bash
node scripts/ingest.mjs --days 21              # default window
node scripts/ingest.mjs --all                  # ignore the seen index, show everything
node scripts/ingest.mjs --source archiweb      # one adapter, for debugging
node scripts/ingest.mjs --print                # dump the digest to stdout
```

## Layout

```
content/queue/<slug>/index.{cs,en}.md            written, awaiting release
content/posts/YYYY-MM-DD-slug/index.{cs,en}.md   published — both locales required
content/posts/YYYY-MM-DD-slug/cover.jpg          a cover photograph, if the story has one
content/pages/<key>/index.{cs,en}.md             standing editorial pages
photos/inbox/                                    staging, local only — gitignored
data/seen.json                                   what has already been covered (committed)
scripts/sources/*.mjs                            one adapter per source
scripts/lib/relevance.mjs                        the Prague + built-environment filter
scripts/validate-posts.mjs                       publication gate
scripts/geocode.mjs                              place name → coordinates, via data/places.json
scripts/attach-photo.mjs                         files an inbox photo onto an article
scripts/make-shortcut.mjs                        emits docs/photo-upload.shortcut
scripts/make-covers.mjs                          writes the desk plates into static/covers
static/covers/                                   the plates, generated once and committed
src/lib/cover.js                                 the desk plates and the photo OG overlay
src/config/{site,categories,pages}.js            single source of truth for routes and taxonomy
src/config/basemap.js                            where the map tiles are, their colours and credit
src/lib/basemap.js                               reads the tiles and draws them, for the build
src/lib/staticmap.js                             the small map beside an article
src/lib/mapstyle.js                              the same map for the interactive map page
scripts/make-diagram.mjs                         a cover that is a route drawn on that map
src/lib/paths.js                                 every URL on the site is built here
tailwind.config.js                               design tokens, ported from design/DESIGN.md
```

Czech is the default locale and is unprefixed; English lives under `/en/`. Both locales share one
ASCII slug per article, so `cs`↔`en` pairing is a prefix swap and hreflang cannot drift.

## Sources

Sixteen adapters, each written against the site's real markup or feed:

| Source | Method | Prague-only | Built-environment-only |
|---|---|:---:|:---:|
| praha.camp (CAMP) | listing scrape (`/magazin`) | ✓ | ✓ |
| IPR Praha | listing scrape (`/aktuality`) | ✓ | ✓ |
| Dopravní podnik (DPP) | listing scrape (press releases) | ✓ | ✓ |
| archiweb.cz | listing scrape (`/n`) — **no RSS**; refusing our bot with HTTP 429 since September 2026 | | ✓ |
| Stavba | RSS of its own `Praha` tag | ✓ | ✓ |
| ArchDaily | RSS of its `prague` tag | ✓ | ✓ |
| Dezeen | RSS of its `prague` tag | ✓ | ✓ |
| Zdopravy.cz | RSS | | ✓ |
| ČT24 — Praha | listing scrape (region section) | | |
| iROZHLAS | Google News **sitemap** — the Praha tag page is 403 to our bot | | |
| Prague Morning | RSS | ✓ | |
| Expats.cz | RSS | | |
| Klub Za starou Prahu | listing scrape (`/menu-leve/aktuality/`) | ✓ | ✓ |
| PID / ROPID | RSS | | ✓ |
| Městské části (Praha 1, 5, 7, 8, 10) | RSS, one adapter | ✓ | |
| Prague City Tourism | RSS | ✓ | |

The two flag columns are `pragueByDefault` / `topicByDefault`, and they carry most of the
filtering: a specialist outlet is trusted on its beat, a general one has to prove every story
against the keyword lists.

For a national outlet, the Prague evidence must be in the **headline** — "Praha" turns up
incidentally in datelines, company names (`Dopravní podnik hl. m. Prahy`) and passing comparisons,
and treating those as evidence let a Vysočina bus tender and a Bavarian rail contract through.

**Every source host must be on the routine environment's network egress allowlist** — it is
per-host, so `www.dpp.cz` and `dpp.cz` are separate entries. A blocked host makes the scan return
nothing, which is indistinguishable from a quiet news day.

Klub Za starou Prahu is a campaigning heritage society, not a news outlet, and is included
deliberately: it is the only source that ever argues a project is a bad idea. Its positions are
attributed to it by name.

iROZHLAS is read through the Google News sitemap their robots.txt advertises, not through the
obvious `/zpravy-tag/praha`, which answers an identified crawler with 403 — Cloudflare bot
management rather than robots.txt, which allows the path. Getting past it would mean pretending to
be a browser, and a refusal is a refusal whatever the mechanism. The sitemap turns out to be the
better channel anyway: it carries each article's editorial keywords, which no RSS feed here does,
and the general feed is a national firehose that would bury a Prague planning story within hours.
It reaches back about three days, so this source cannot be backfilled after a missed run.

Deferred: **Správa železnic** would be a valuable primary source for the airport line and Masarykovo
nádraží, but its press page is a Liferay portal that server-renders only navigation — the releases
arrive via JS, so there is nothing to scrape without a headless browser.

The ČT24 Prague section is where the reporting behind the regional TV bulletin — long broadcast as
*Z metropole*, now *Události v regionech – Praha* — is written up. The `edu.ceskatelevize.cz` page
under the old title is a historical archive (Havel, the Prague uprising), not current news.

## Adding a source

Create `scripts/sources/<id>.mjs` exporting:

```js
export default {
  id, name, homepage, language,
  pragueByDefault,   // the outlet only covers Prague
  topicByDefault,    // the outlet only covers the built environment
  async fetchItems({ limit }) {
    return [{ url, title, summary, publishedAt, tags }]
  },
}
```

Register it in `scripts/sources/index.mjs`. Return `null` for anything you cannot determine rather
than guessing — those values are shown to the desk.

The two `*ByDefault` flags carry most of the filtering: a specialist outlet is trusted on topic, a
general news source has to prove each story against the keyword lists in `scripts/lib/relevance.mjs`.

## Maps

Every map on the site comes from one extract of [OpenStreetMap](https://www.openstreetmap.org/copyright)
data in [Protomaps](https://protomaps.com) tiles, hosted at `tiles.monkilabs.dev`. The maps beside the
articles are drawn during the build and served from the site itself, so an article loads nothing from
another domain. Only the map page reads the tiles in the browser, with MapLibre.

So a build reads the tiles too. When it cannot, it fails on GitHub, where the result would be
published. Anywhere else it warns and leaves the article maps out.

## Deployment

Push to `master` → `.github/workflows/deploy.yml` validates content, builds, and deploys to GitHub
Pages. `static/CNAME` carries the custom domain.

**Repository setting required:** Settings → Pages → Source must be **GitHub Actions**, not
"Deploy from a branch".

## Design

`design/DESIGN.md` holds the "Urban Authority" design system and `design/code.html` a reference
article page. `tailwind.config.js` is ported from it verbatim — change the design system first,
not the Tailwind config. Shape language is sharp: no rounded corners anywhere.

`src/lib/cover.js` draws the desk plates — a saturated ground in the desk's colour, one
architectural motif in **axonometric**, the desk name in the brand serif. Axonometric because it
is the drawing convention of the subject, and because SVG polygons express it exactly: every solid
shows three faces filled with the same surface colour at different opacities, so depth is read
from tone and the palette gains nothing. It runs once, not per build:

```bash
npm run covers     # writes static/covers/, commit the result
```

Every article on a desk shows that desk's plate, so the browser fetches one file and reuses it
across the archive. Only an article carrying a photograph gets a social card built for it, which
`gatsby-node.js` composites in `onPostBuild`.

## Photographs

A cover is the generated plate or a photograph the desk took itself. Nothing else: no press
handouts, no photography from the outlets we read, no stock, no generated imagery of real places.
That is the promise on the Editorial Standards page and the gate enforces the mechanical half of
it — a photographed cover without alt text in both languages and a named credit does not publish.

Capture is deliberately stupid, because the decisions cannot be made where the photograph is
taken. An iOS Shortcut (`docs/photo-shortcut.md`) opens the camera, takes the location from
CoreLocation, converts and resizes on-device, and writes the picture plus a one-line note into
`iCloud Drive/PragueInsider/`. It picks no article, writes no caption and holds no credentials —
the Mac is where photographs get attached, and iCloud Drive is already there.

```bash
npm run photos     # drain iCloud Drive into photos/inbox, then rank each against the archive
```

Each photo prints with its note, its coordinates and up to five candidate articles, scored on
distance from each article's `location` and on word overlap with the note. The desk — `/photo-desk`
— reads that, picks the story, writes the alt text and caption in Czech and English, and files it:

```bash
node scripts/attach-photo.mjs --photo <file> --slug <slug> \
  --alt-en "…" --alt-cs "…" --caption-en "…" --caption-cs "…"
```

That rotates, resizes to 2000px, strips the metadata, writes the file beside the markdown and
patches `cover:` in both locales. Remove the photograph and the article falls back to its desk
plate automatically, because that is derived from `category`. Inline body images need
none of this — drop the file beside `index.<locale>.md` and write `![alt](./file.jpg)`.

Step by step, including replacing and removing one: [`docs/attaching-a-photo.md`](docs/attaching-a-photo.md).

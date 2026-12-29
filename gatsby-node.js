const path = require('path')
const fs = require('fs/promises')
const { createHash } = require('crypto')
const { createFilePath } = require('gatsby-source-filesystem')

const { LOCALES, DEFAULT_LOCALE } = require('./src/config/site')
const { CATEGORIES } = require('./src/config/categories')
const { STATIC_PAGES } = require('./src/config/pages')
const { postPath, categoryPath, homePath, staticPagePath, mapPath } = require('./src/lib/paths')
const { ogPhotoOverlaySvg, FORMATS } = require('./src/lib/cover')
const { openBasemap } = require('./src/lib/basemap')
const { drawLocator } = require('./src/lib/staticmap')

/**
 * Content lives at content/<collection>/<name>/index.<locale>.md.
 * For posts, <name> is `YYYY-MM-DD-slug`; the date prefix keeps the directory listing
 * chronological but is stripped from the URL.
 */
const parseFilePath = (relativePath) => {
  const match = /^\/([^/]+)\/index\.([a-z]{2})\/?$/.exec(relativePath)
  if (!match) return null
  const [, dirName, locale] = match
  if (!LOCALES.includes(locale)) return null
  const slug = dirName.replace(/^\d{4}-\d{2}-\d{2}-/, '')
  return { slug, locale }
}

exports.onCreateNode = ({ node, actions, getNode }) => {
  if (node.internal.type !== 'MarkdownRemark') return
  const { createNodeField } = actions

  const parent = getNode(node.parent)
  const collection = parent?.sourceInstanceName // "posts" | "pages"
  if (!collection) return

  const relativePath = createFilePath({ node, getNode, trailingSlash: true })
  const parsed = parseFilePath(relativePath)
  if (!parsed) {
    reportBadPath(relativePath)
    return
  }

  const { slug, locale } = parsed
  const pagePath =
    collection === 'posts' ? postPath(locale, slug) : staticPagePath(locale, slug)

  createNodeField({ node, name: 'collection', value: collection })
  createNodeField({ node, name: 'locale', value: locale })
  createNodeField({ node, name: 'slug', value: slug })
  createNodeField({ node, name: 'path', value: pagePath })

  // `category` answers "which desk owns this" — it picks the cover's colour and motif, the map
  // marker and the label, and all three need exactly one answer. Appearing in a feed does not,
  // so `alsoIn` cross-files without disturbing any of that. They are flattened here because
  // Gatsby's filters have no `or`: one list field keeps the category page a single query.
  const desks = [node.frontmatter?.category, ...(node.frontmatter?.alsoIn || [])].filter(Boolean)
  createNodeField({ node, name: 'desks', value: desks })
}

const badPaths = new Set()
const reportBadPath = (relativePath) => {
  if (badPaths.has(relativePath)) return
  badPaths.add(relativePath)
  console.warn(
    `[prague-insider] skipping "${relativePath}" — expected <name>/index.<${LOCALES.join('|')}>.md`
  )
}

/**
 * Explicit types so the site still builds when no post yet uses an optional field
 * (a fresh clone has no geotagged posts, so `location` would otherwise be un-inferrable).
 */
exports.createSchemaCustomization = ({ actions }) => {
  actions.createTypes(`
    type MarkdownRemark implements Node {
      frontmatter: Frontmatter
      fields: Fields
    }

    type Fields {
      collection: String
      locale: String
      slug: String
      path: String
      desks: [String!]
    }

    type Frontmatter {
      title: String!
      dek: String
      date: Date @dateformat
      updated: Date @dateformat
      category: String
      alsoIn: [String!]
      tags: [String!]
      district: String
      location: GeoPoint
      sources: [SourceRef!]
      cover: CoverConfig
      figures: [FigureRef!]
      author: String
      aiGenerated: Boolean
      featured: Boolean
      draft: Boolean
      lang: String
      slug: String
    }

    type GeoPoint {
      lat: Float
      lng: Float
    }

    type SourceRef {
      title: String
      url: String
      publisher: String
      date: Date @dateformat
    }

    type FigureRef {
      file: String
      credit: String
      kind: String
      source: String
      figure: String
    }

    type CoverConfig {
      photo: File @fileByRelativePath
      alt: String
      caption: String
      credit: String
      shot: Date @dateformat
      kind: String
      source: String
      figure: String
    }
  `)
}

const pointKey = ({ lat, lng }) => `${lat}_${lng}`

/** What is drawn already, so that `gatsby develop` does not draw it again on every edit. */
const locators = new Map()

/**
 * The sidebar maps, one per place however many articles and languages share it. Written as files into
 * public/, and returned as what the article page needs to show them.
 *
 * Only the build that publishes has to have them. The desk also builds before it commits, on a machine
 * that may reach the hosts it reads the news from and no others, and an article is not wrong because
 * its map could not be drawn there.
 */
const drawLocators = async (posts, reporter) => {
  const points = new Map()
  for (const { frontmatter: { location } } of posts) {
    if (location?.lat && location?.lng) points.set(pointKey(location), location)
  }

  try {
    const basemap = openBasemap()
    await Promise.all(
      [...points].map(async ([key, point]) => {
        if (!locators.has(key)) locators.set(key, await drawLocator(basemap, point))
      })
    )
  } catch (error) {
    const message = `[prague-insider] the article maps could not be drawn: ${error.message}`
    if (process.env.GITHUB_ACTIONS) reporter.panicOnBuild(message)
    else reporter.warn(`${message}. Articles are built without one. The deploy does not go ahead like this.`)
  }

  const dir = path.join(__dirname, 'public/locator')
  await fs.mkdir(dir, { recursive: true })
  const drawn = new Map()
  for (const key of points.keys()) {
    const locator = locators.get(key)
    if (!locator) {
      if (locators.has(key)) reporter.warn(`[prague-insider] ${key} is outside our map, so its article shows none`)
      continue
    }
    const file = `${key}.${createHash('sha256').update(locator.svg).digest('hex').slice(0, 8)}.svg`
    await fs.writeFile(path.join(dir, file), locator.svg)
    drawn.set(key, { src: `/locator/${file}`, ...locator.map })
  }
  reporter.info(`[prague-insider] article maps: ${drawn.size}/${points.size} places`)
  return drawn
}

exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createPage } = actions

  const result = await graphql(`
    {
      posts: allMarkdownRemark(
        filter: { fields: { collection: { eq: "posts" } }, frontmatter: { draft: { ne: true } } }
        sort: { frontmatter: { date: DESC } }
      ) {
        nodes {
          id
          fields { locale slug path }
          frontmatter { title category date location { lat lng } }
        }
      }
      pages: allMarkdownRemark(filter: { fields: { collection: { eq: "pages" } } }) {
        nodes {
          id
          fields { locale slug path }
        }
      }
    }
  `)

  if (result.errors) {
    reporter.panicOnBuild('Failed to load content for page creation', result.errors)
    return
  }

  const posts = result.data.posts.nodes
  const pages = result.data.pages.nodes

  const postsByLocale = Object.fromEntries(LOCALES.map((l) => [l, []]))
  posts.forEach((post) => postsByLocale[post.fields.locale]?.push(post))

  // A post can legitimately exist in one locale only (a translation that has not landed yet).
  // Track what exists so the language switcher never points at a 404.
  const published = new Set(posts.map((post) => `${post.fields.locale}:${post.fields.slug}`))
  const counterpartPath = (locale, slug) => {
    const other = locale === 'cs' ? 'en' : 'cs'
    return published.has(`${other}:${slug}`) ? postPath(other, slug) : homePath(other)
  }

  // --- articles ---------------------------------------------------------------------------
  const drawn = await drawLocators(posts, reporter)
  const articleTemplate = path.resolve('./src/templates/article.jsx')
  posts.forEach((post) => {
    const { locale, slug } = post.fields

    // Related = same desk, newest first, then any recent post if the desk is thin.
    const sameLocale = postsByLocale[locale] || []
    const sameCategory = sameLocale.filter(
      (other) => other.id !== post.id && other.frontmatter.category === post.frontmatter.category
    )
    const fallback = sameLocale.filter(
      (other) => other.id !== post.id && !sameCategory.some((c) => c.id === other.id)
    )
    const relatedIds = [...sameCategory, ...fallback].slice(0, 3).map((other) => other.id)

    createPage({
      path: post.fields.path,
      component: articleTemplate,
      context: {
        id: post.id,
        slug,
        locale,
        relatedIds,
        locator: drawn.get(pointKey(post.frontmatter.location || {})) || null,
        translationPath: counterpartPath(locale, slug),
        // hreflang only advertises locales that actually exist for this story.
        alternates: LOCALES.filter((l) => published.has(`${l}:${slug}`)).map((l) => ({
          locale: l,
          path: postPath(l, slug),
        })),
      },
    })
  })

  // --- home -------------------------------------------------------------------------------
  const homeTemplate = path.resolve('./src/templates/home.jsx')
  LOCALES.forEach((locale) => {
    createPage({
      path: homePath(locale),
      component: homeTemplate,
      context: {
        locale,
        translationPath: homePath(locale === 'cs' ? 'en' : 'cs'),
        alternates: LOCALES.map((l) => ({ locale: l, path: homePath(l) })),
      },
    })
  })

  // --- category feeds ---------------------------------------------------------------------
  const categoryTemplate = path.resolve('./src/templates/category.jsx')
  LOCALES.forEach((locale) => {
    CATEGORIES.forEach((category) => {
      createPage({
        path: categoryPath(locale, category.key),
        component: categoryTemplate,
        context: {
          locale,
          categoryKey: category.key,
          translationPath: categoryPath(locale === 'cs' ? 'en' : 'cs', category.key),
          alternates: LOCALES.map((l) => ({ locale: l, path: categoryPath(l, category.key) })),
        },
      })
    })
  })

  // --- standing pages ---------------------------------------------------------------------
  const pageTemplate = path.resolve('./src/templates/page.jsx')
  pages.forEach((page) => {
    const { locale, slug } = page.fields
    const pageConfig = STATIC_PAGES.find((p) => p.key === slug)
    if (!pageConfig) {
      reporter.warn(`[prague-insider] content/pages/${slug} has no entry in src/config/pages.js`)
      return
    }
    createPage({
      path: page.fields.path,
      component: pageTemplate,
      context: {
        id: page.id,
        locale,
        pageKey: slug,
        translationPath: staticPagePath(locale === 'cs' ? 'en' : 'cs', slug),
        alternates: LOCALES.map((l) => ({ locale: l, path: staticPagePath(l, slug) })),
      },
    })
  })

  // --- map --------------------------------------------------------------------------------
  const mapTemplate = path.resolve('./src/templates/map.jsx')
  LOCALES.forEach((locale) => {
    createPage({
      path: mapPath(locale),
      component: mapTemplate,
      context: {
        locale,
        translationPath: mapPath(locale === 'cs' ? 'en' : 'cs'),
        alternates: LOCALES.map((l) => ({ locale: l, path: mapPath(l) })),
      },
    })
  })
}

/** The 404 page is locale-less; give it the default locale's chrome. */
exports.onCreatePage = ({ page, actions }) => {
  if (!page.context?.locale) {
    actions.deletePage(page)
    actions.createPage({
      ...page,
      context: {
        ...page.context,
        locale: DEFAULT_LOCALE,
        translationPath: homePath('en'),
        alternates: [],
      },
    })
  }
}

/**
 * React's SSR stream occasionally emits a stray NUL byte at a chunk boundary, sometimes inside a
 * multi-byte UTF-8 character. It corrupts the rendered text and makes the file read as binary data
 * rather than HTML; 33 live pages had one. Returns the files it cleaned.
 */
const stripNulBytes = async (dir) => {
  const cleaned = []
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      cleaned.push(...(await stripNulBytes(full)))
    } else if (entry.name.endsWith('.html')) {
      const buf = await fs.readFile(full)
      if (buf.includes(0)) {
        await fs.writeFile(full, buf.filter((byte) => byte !== 0))
        cleaned.push(full)
      }
    }
  }
  return cleaned
}

/**
 * Post-build artefacts: the client-side search index and the social cards.
 *
 * OG cards are now built only for articles carrying a photograph; every other article shares its
 * desk's plate from static/covers/, written once by scripts/make-covers.mjs. sharp renders the
 * headline overlay through librsvg, which resolves fonts through fontconfig and cannot see our
 * webfonts — so it falls back to generic serif/monospace families. That costs a little typographic
 * fidelity on a 1200x630 social thumbnail and keeps one cover implementation instead of two.
 */
exports.onPostBuild = async ({ graphql, reporter }) => {
  const publicDir = path.join(__dirname, 'public')

  // First, because the steps below can return early.
  const cleaned = await stripNulBytes(publicDir)
  if (cleaned.length) {
    reporter.warn(`[prague-insider] stripped stray NUL bytes from ${cleaned.length} HTML file(s)`)
  }

  const result = await graphql(`
    {
      allMarkdownRemark(
        filter: { fields: { collection: { eq: "posts" } }, frontmatter: { draft: { ne: true } } }
        sort: { frontmatter: { date: DESC } }
      ) {
        nodes {
          excerpt(pruneLength: 900)
          fields { locale slug path }
          frontmatter {
            title
            dek
            date
            category
            tags
            cover { photo { absolutePath } }
          }
        }
      }
    }
  `)

  if (result.errors) {
    reporter.warn('[prague-insider] post-build artefacts skipped — content query failed')
    return
  }

  const nodes = result.data.allMarkdownRemark.nodes

  // --- search index -----------------------------------------------------------------------
  const index = nodes.map((node) => ({
    path: node.fields.path,
    locale: node.fields.locale,
    title: node.frontmatter.title,
    dek: node.frontmatter.dek || '',
    date: node.frontmatter.date,
    category: node.frontmatter.category,
    tags: node.frontmatter.tags || [],
    text: node.excerpt,
  }))
  await fs.writeFile(path.join(publicDir, 'search-index.json'), JSON.stringify(index))
  reporter.info(`[prague-insider] search index: ${index.length} entries`)

  // --- OG cards ------------------------------------------------------------------------------
  //
  // Only for articles that carry a photograph. Everything else shares its desk's plate from
  // static/covers/, written once by scripts/make-covers.mjs — so a build that publishes no
  // photographs rasterises nothing at all, where it used to render one PNG per article per locale
  // whose only difference from its neighbour was a headline the platforms render as text anyway.
  const photographed = nodes.filter((node) => node.frontmatter.cover?.photo?.absolutePath)

  if (photographed.length === 0) {
    reporter.info('[prague-insider] OG cards: none needed — no photographed covers')
    return
  }

  let sharp
  try {
    sharp = require('sharp')
  } catch (error) {
    reporter.warn('[prague-insider] sharp unavailable — photographed articles fall back to their desk plate')
    return
  }

  const ogDir = path.join(publicDir, 'og')
  await fs.mkdir(ogDir, { recursive: true })

  /**
   * The photograph cropped to 1200x630 with the headline composited over a scrim. If the file is
   * unreadable we skip it: Seo falls back to the desk plate, which is a worse card than the photo
   * and a much better one than none.
   */
  const renderPhotoCard = async (photoPath, overlay, file) => {
    try {
      const base = await sharp(photoPath)
        .rotate() // honour EXIF orientation before we drop the metadata
        .resize(FORMATS.og.w, FORMATS.og.h, { fit: 'cover', position: 'attention' })
        .toBuffer()
      const buffer = await sharp(base)
        .composite([{ input: Buffer.from(overlay), top: 0, left: 0 }])
        .png({ compressionLevel: 9 })
        .toBuffer()
      await fs.writeFile(path.join(ogDir, file), buffer)
      return true
    } catch (error) {
      reporter.warn(`[prague-insider] photo OG card failed for ${file} (${error.message}) — falling back to the desk plate`)
      return false
    }
  }

  let rendered = 0
  for (const node of photographed) {
    const { locale, slug } = node.fields
    const category = CATEGORIES.find((c) => c.key === node.frontmatter.category)
    const overlay = ogPhotoOverlaySvg({
      title: node.frontmatter.title,
      category: node.frontmatter.category,
      label: category ? category.label[locale] : node.frontmatter.category,
    })
    if (await renderPhotoCard(node.frontmatter.cover.photo.absolutePath, overlay, `${slug}-${locale}.png`)) {
      rendered += 1
    }
  }

  reporter.info(`[prague-insider] OG cards: ${rendered}/${photographed.length} photographed`)
}

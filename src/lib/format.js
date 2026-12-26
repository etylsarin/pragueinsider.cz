const DATE_LOCALE = { cs: 'cs-CZ', en: 'en-GB' }

/** Counts need plural forms ("před 1 týdnem", "před 2 týdny"), so the wording is Intl's, not ours. */
const relative = (locale, count, unit, numeric) =>
  new Intl.RelativeTimeFormat(DATE_LOCALE[locale] || 'cs-CZ', { numeric }).format(-count, unit)

/** "24. října 2024" / "24 October 2024" */
const formatDate = (isoDate, locale) => {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(DATE_LOCALE[locale] || 'cs-CZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/** "24. 10. 2024" / "24 Oct 2024" — for dense metadata rows. */
const formatDateShort = (isoDate, locale) => {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(DATE_LOCALE[locale] || 'cs-CZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/**
 * Sidebar-style relative age ("2 days ago"), falling back to an absolute date past a month
 * so old related links never read as vague.
 *
 * `now` is injectable because Gatsby renders this at build time and again on hydration —
 * callers that care about stability pass a fixed reference.
 */
const formatRelative = (isoDate, locale, now = new Date()) => {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  const days = Math.floor((now - date) / 86400000)
  if (days < 7) return relative(locale, Math.max(0, days), 'day', 'auto')
  // "last week" would be wrong for a story from thirteen days ago; "1 week ago" is not.
  if (days < 30) return relative(locale, Math.floor(days / 7), 'week', 'always')
  return formatDateShort(isoDate, locale)
}

/** Rough reading time from the rendered markdown word count. */
const readingMinutes = (words) => Math.max(1, Math.round((words || 0) / 200))

module.exports = { formatDate, formatDateShort, formatRelative, readingMinutes }

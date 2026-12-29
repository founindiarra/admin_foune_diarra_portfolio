const TIME_ZONE = 'Africa/Abidjan'

const dateTime = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

/** « 29 déc., 13:27 » */
export const formatDateTime = (value) => dateTime.format(new Date(value))

const formatter = (options) => {
  const format = new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' })
  // « 2026-12 » ou « 2026-12-29 »
  return (date) => format.format(new Date(`${date.padEnd(10, '-01')}T00:00:00Z`))
}

const formats = {
  day: { short: formatter({ day: 'numeric', month: 'short' }), long: formatter({ dateStyle: 'full' }) },
  month: { short: formatter({ month: 'short' }), long: formatter({ month: 'long', year: 'numeric' }) },
}

/** Date d'une barre du graphique : un jour ou un mois. */
export const formatPeriod = (date, length) => formats[date.length === 7 ? 'month' : 'day'][length](date)

export const plural = (count, one, many = `${one}s`) => `${count} ${count > 1 ? many : one}`

const fullDate = formatter({ day: 'numeric', month: 'long', year: 'numeric' })
const formatDate = (date) => fullDate(date).replace(/^1 /, '1er ')

/** « Du 1er août 2026 au 31 octobre 2026 », ou « Depuis le… » pour un poste en cours. */
export function formatDateRange(start, end) {
  if (!start) return ''
  return end ? `Du ${formatDate(start)} au ${formatDate(end)}` : `Depuis le ${formatDate(start)}`
}

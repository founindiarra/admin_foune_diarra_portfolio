/** « Beauté Halal » devient « beaute-halal ». */
export const slugify = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/gi, 'oe')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Recherche sans tenir compte des accents ni des majuscules. */
export const matches = (search, ...texts) => slugify(texts.join(' ')).includes(slugify(search))

/** « Foune Diarra » donne « FD ». */
export const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? '')
    .join('')
    .toUpperCase()

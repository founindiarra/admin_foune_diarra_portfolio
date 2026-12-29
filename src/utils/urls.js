export const siteUrl = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/$/, '')

/** Une image livrée avec le site a un chemin relatif (`/images/…`) : on ajoute l'adresse du site. */
export const imageUrl = (src) => (src?.startsWith('/') ? siteUrl + src : src)

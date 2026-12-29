export const MAX_FILE_SIZE = 10 * 1024 * 1024
export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp'

export function toFormData(values) {
  const data = new FormData()
  for (const [name, value] of Object.entries(values)) data.append(name, value)
  return data
}

/** Message d'erreur, ou une chaîne vide si le fichier convient. L'API refait le contrôle. */
export function checkFile(file, accept) {
  if (!accept.split(',').includes(file.type)) {
    return accept === IMAGE_TYPES
      ? 'Choisissez une image JPG, PNG ou WebP.'
      : 'Choisissez un fichier PDF.'
  }
  return file.size > MAX_FILE_SIZE ? 'Ce fichier dépasse 10 Mo.' : ''
}

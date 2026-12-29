import axios from 'axios'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 20_000,
})

let getToken = () => null
let onExpired = () => {}

/** Branché par la session : ce fichier ne dépend ainsi ni de Pinia ni du routeur. */
export function connectSession(session) {
  getToken = session.getToken
  onExpired = session.onExpired
}

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

/** Erreur prête à afficher : `message`, et `fields` pour les champs à corriger. */
export class ApiError extends Error {
  constructor(message, { status = 0, fields = {} } = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response, config } = error
    if (!response) {
      throw new ApiError("L'API ne répond pas. Vérifiez que MySQL et le backend sont démarrés.")
    }
    // Un 401 sans jeton vient de la page de connexion : mot de passe incorrect.
    const sent = config.headers.Authorization
    if (response.status === 401 && sent && sent === `Bearer ${getToken()}`) onExpired()
    const { message = 'Une erreur est survenue.', fields } = response.data?.error ?? {}
    throw new ApiError(message, { status: response.status, fields })
  },
)

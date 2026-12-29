import { http } from './http'

export const login = async (credentials) => (await http.post('/auth/login', credentials)).data

/** Ferme la connexion sur tous les appareils. */
export const logout = () => http.post('/auth/logout')

/** Ferme les autres connexions et renvoie une nouvelle session. */
export const changePassword = async (passwords) => (await http.put('/auth/password', passwords)).data

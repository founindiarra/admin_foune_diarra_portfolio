import { http } from './http'

/** `range` : 7d, 30d ou 12m. */
export const getStats = async (range) => (await http.get('/stats', { params: { range } })).data

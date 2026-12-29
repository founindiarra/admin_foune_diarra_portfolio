import { http } from './http'

export const getSiteTexts = async () => (await http.get('/site-texts')).data
export const saveSiteTexts = async (texts) => (await http.put('/site-texts', texts)).data

import { http } from './http'

export const getMessages = async (params) => (await http.get('/messages', { params })).data
export const setMessageRead = (id, isRead) => http.patch(`/messages/${id}`, { isRead })
export const removeMessage = (id) => http.delete(`/messages/${id}`)

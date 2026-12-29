import { toFormData } from '@/utils/files'
import { http } from './http'

export const getProfile = async () => (await http.get('/profile')).data

/** L'API remplace tout le profil : on part de sa version actuelle pour changer seulement `changes`. */
export async function updateProfile(changes) {
  return (await http.put('/profile', { ...(await getProfile()), ...changes })).data
}

export const savePhoto = async (file, alt) =>
  (await http.put('/profile/photo', toFormData({ file, alt }))).data
export const savePhotoAlt = async (alt) => (await http.patch('/profile/photo', { alt })).data
export const removePhoto = async () => (await http.delete('/profile/photo')).data

export const saveCv = async (file) => (await http.put('/profile/cv', toFormData({ file }))).data
export const removeCv = async () => (await http.delete('/profile/cv')).data

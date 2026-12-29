import { toFormData } from '@/utils/files'
import { http } from './http'
import { createListService } from './listService'

const imagesPath = (projectId) => `/projects/${projectId}/images`

export const projectsService = {
  ...createListService('/projects'),
  /** `image` : { file, alt, device } */
  addImage: (projectId, image) => http.post(imagesPath(projectId), toFormData(image)),
  updateImage: (projectId, { id, alt, device }) =>
    http.put(`${imagesPath(projectId)}/${id}`, { alt, device }),
  removeImage: (projectId, id) => http.delete(`${imagesPath(projectId)}/${id}`),
  reorderImages: (projectId, ids) => http.put(`${imagesPath(projectId)}/order`, { ids }),
}

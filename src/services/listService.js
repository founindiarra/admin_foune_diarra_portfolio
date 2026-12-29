import { http } from './http'

/** Opérations communes aux listes de l'API : lire, ajouter, modifier, supprimer, ranger. */
export const createListService = (path) => ({
  list: async () => (await http.get(path)).data,
  /** Ajoute l'élément, ou le remplace s'il a déjà un identifiant. */
  save: async ({ id, ...item }) =>
    (await (id ? http.put(`${path}/${id}`, item) : http.post(path, item))).data,
  remove: (id) => http.delete(`${path}/${id}`),
  reorder: (ids) => http.put(`${path}/order`, { ids }),
})

import { computed, nextTick, reactive, ref } from 'vue'
import { useToastStore } from '@/stores/toasts'

/** Un champ vide de l'API (null) s'affiche comme un texte vide ; l'API fait l'inverse. */
const withoutNulls = (value) => JSON.parse(JSON.stringify(value), (key, item) => item ?? '')

/**
 * Formulaire relié à l'API. `save(valeurs)` envoie les données ; les erreurs de chaque champ
 * viennent de l'API, qui contrôle tout. `element` sert à aller au premier champ à corriger.
 */
export function useForm({ save, success, element }) {
  const toasts = useToastStore()
  const form = reactive({})
  const errors = ref({})
  const message = ref('')
  const isSaving = ref(false)
  const saved = ref('{}')
  const isDirty = computed(() => JSON.stringify(form) !== saved.value)

  function markSaved() {
    saved.value = JSON.stringify(form)
  }

  function fill(values) {
    for (const key of Object.keys(form)) delete form[key]
    Object.assign(form, withoutNulls(values))
    errors.value = {}
    message.value = ''
    markSaved()
  }

  /** Erreur du champ, ou de l'un de ses éléments : `technologies` trouve aussi `technologies.2`. */
  function errorOf(name) {
    const key = Object.keys(errors.value).find((key) => key === name || key.startsWith(`${name}.`))
    return key ? errors.value[key] : ''
  }

  async function submit() {
    if (isSaving.value) return false
    isSaving.value = true
    errors.value = {}
    message.value = ''
    const sent = JSON.stringify(form)
    try {
      await save(JSON.parse(sent))
      saved.value = sent
      if (success) toasts.success(success)
      return true
    } catch (error) {
      errors.value = error.fields ?? {}
      message.value = error.message
      nextTick(() => element?.value?.querySelector('[aria-invalid="true"]')?.focus())
      return false
    } finally {
      isSaving.value = false
    }
  }

  return { form, errorOf, message, isSaving, isDirty, fill, submit }
}

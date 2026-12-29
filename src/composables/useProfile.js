import { onMounted, ref } from 'vue'
import { getProfile } from '@/services/profileService'

export function useProfile() {
  const profile = ref(null)
  const error = ref('')

  async function load() {
    error.value = ''
    try {
      profile.value = await getProfile()
    } catch (reason) {
      error.value = reason.message
    }
  }
  onMounted(load)

  return { profile, error, load }
}

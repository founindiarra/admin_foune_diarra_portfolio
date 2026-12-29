import { onBeforeUnmount, onMounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useConfirmStore } from '@/stores/confirm'

/** Demande confirmation avant de quitter une page qui a des changements non enregistrés. */
export function useLeaveGuard(hasChanges) {
  const confirm = useConfirmStore()
  const auth = useAuthStore()

  onBeforeRouteLeave(() => {
    // Session expirée : il faut pouvoir revenir à la connexion.
    if (!auth.isLoggedIn || !hasChanges()) return true
    return confirm.ask({
      title: 'Quitter sans enregistrer ?',
      text: 'Vos derniers changements seront perdus.',
      action: 'Quitter',
      danger: true,
    })
  })

  const onBeforeUnload = (event) => {
    if (hasChanges()) event.preventDefault()
  }
  onMounted(() => window.addEventListener('beforeunload', onBeforeUnload))
  onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload))
}

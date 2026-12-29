<script setup>
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { Bell, ExternalLink, Menu, X } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useConfirmStore } from '@/stores/confirm'
import { useInboxStore } from '@/stores/inbox'
import { useToastStore } from '@/stores/toasts'
import { siteUrl } from '@/utils/urls'
import SideMenu from './SideMenu.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const inbox = useInboxStore()
const confirm = useConfirmStore()
const toasts = useToastStore()

// Sur téléphone et tablette, le menu s'ouvre par-dessus la page.
const drawer = useTemplateRef('drawer')
const closeDrawer = () => drawer.value?.close()
watch(() => route.fullPath, closeDrawer)

onMounted(() => {
  inbox.start()
  // Une erreur est déjà signalée par la page affichée.
  inbox.refresh().catch(() => {})
})
onBeforeUnmount(inbox.stop)

async function logout() {
  closeDrawer()
  const isConfirmed = await confirm.ask({
    title: 'Se déconnecter ?',
    text: 'La connexion sera fermée sur tous vos appareils.',
    action: 'Se déconnecter',
  })
  if (!isConfirmed) return
  try {
    await auth.logout()
    toasts.success('Vous êtes déconnectée.')
  } catch (error) {
    // 401 : la session était déjà fermée.
    if (error.status !== 401) {
      toasts.error("Déconnexion faite ici, mais l'API n'a pas répondu pour les autres appareils.")
    }
  }
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="min-h-dvh lg:pl-67">
    <aside class="fixed inset-y-3 left-3 hidden w-64 overflow-hidden rounded-xl lg:block">
      <SideMenu @logout="logout" />
    </aside>

    <dialog
      ref="drawer"
      aria-label="Menu"
      class="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-night p-0 backdrop:bg-night/60 lg:hidden"
      @click.self="closeDrawer"
    >
      <SideMenu @logout="logout" />
      <button
        type="button"
        class="absolute top-5 right-3 grid size-11 place-items-center rounded-lg text-gray-300 hover:text-white focus-visible:outline-brand-light"
        aria-label="Fermer le menu"
        @click="closeDrawer"
      >
        <X :size="22" aria-hidden="true" />
      </button>
    </dialog>

    <header class="sticky top-0 z-20 bg-mist/90 backdrop-blur">
      <div class="mx-auto flex h-18 max-w-7xl lg:h-22 items-center gap-2 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          class="-ml-2 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-white lg:hidden"
          aria-label="Ouvrir le menu"
          @click="drawer.showModal()"
        >
          <Menu :size="22" aria-hidden="true" />
        </button>
        <h1 class="min-w-0 flex-1 truncate text-xl font-bold sm:text-2xl lg:text-3xl">{{ route.meta.title }}</h1>

        <a
          v-if="siteUrl"
          :href="siteUrl"
          target="_blank"
          rel="noopener"
          class="flex h-11 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold transition-colors hover:border-gray-400"
        >
          <ExternalLink :size="18" class="text-brand" aria-hidden="true" />
          <span class="max-sm:sr-only">Voir le site</span>
        </a>
        <RouterLink
          :to="{ name: 'messages' }"
          class="relative grid size-11 shrink-0 place-items-center rounded-lg border border-gray-200 bg-white transition-colors hover:border-gray-400"
          :aria-label="`Messages non lus : ${inbox.unread}`"
        >
          <Bell :size="20" aria-hidden="true" />
          <span
            v-if="inbox.unread"
            class="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-brand px-1 text-center text-xs leading-5 font-bold text-white"
          >
            {{ inbox.unread > 99 ? '99+' : inbox.unread }}
          </span>
        </RouterLink>
      </div>
    </header>

    <main class="mx-auto max-w-7xl p-4 sm:p-6 lg:px-8 lg:pt-3">
      <!-- La clé recharge la page quand on passe de « Nouveau projet » au projet créé. -->
      <RouterView :key="route.path" />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, useRoute } from 'vue-router'
import { LogOut } from 'lucide-vue-next'
import BrandMark from '@/components/ui/BrandMark.vue'
import { menu } from '@/router/menu'
import { useAuthStore } from '@/stores/auth'
import { useInboxStore } from '@/stores/inbox'

defineEmits(['logout'])
const auth = useAuthStore()
const inbox = useInboxStore()
const route = useRoute()

const linkClass =
  'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-brand-light'
</script>

<template>
  <div class="flex h-full flex-col overflow-y-auto bg-night p-4 text-white">
    <p class="flex items-center gap-3 px-2 py-2">
      <BrandMark class="size-10 shrink-0" />
      <span class="leading-tight">
        <span class="block font-bold">Foune Diarra</span>
        <span class="text-sm text-gray-400">Administration</span>
      </span>
    </p>

    <nav class="mt-6 flex-1" aria-label="Menu principal">
      <ul class="space-y-1">
        <!-- Un filet sépare l'accueil, le contenu du site et la gestion. -->
        <li
          v-for="item in menu"
          :key="item.name"
          :class="{ 'mt-3 border-t border-white/10 pt-3': ['profile', 'messages'].includes(item.name) }"
        >
          <RouterLink
            :to="{ name: item.name }"
            :class="[linkClass, route.meta.menu === item.name ? 'bg-white/10 font-semibold' : 'text-gray-300']"
            :aria-current="route.meta.menu === item.name ? 'page' : undefined"
          >
            <component
              :is="item.icon"
              :size="20"
              class="shrink-0"
              :class="route.meta.menu === item.name ? 'text-brand-light' : 'text-gray-400'"
              aria-hidden="true"
            />
            <span class="flex-1">{{ item.label }}</span>
            <span
              v-if="item.name === 'messages' && inbox.unread"
              class="rounded-full bg-brand-light px-2 py-0.5 text-xs font-bold text-night"
            >
              {{ inbox.unread }}<span class="sr-only"> non lus</span>
            </span>
          </RouterLink>
        </li>
      </ul>
    </nav>

    <div class="mt-6 border-t border-white/10 pt-3">
      <p class="truncate px-3 pb-1 text-sm text-gray-400" :title="auth.email">{{ auth.email }}</p>
      <button type="button" :class="linkClass" class="text-gray-300" @click="$emit('logout')">
        <LogOut :size="20" class="shrink-0 text-gray-400" aria-hidden="true" />
        Déconnexion
      </button>
    </div>
  </div>
</template>

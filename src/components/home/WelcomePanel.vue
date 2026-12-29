<script setup>
import { RouterLink } from 'vue-router'
import { Pencil, Plus } from 'lucide-vue-next'
import { imageUrl } from '@/utils/urls'

defineProps({ profile: { type: Object, required: true } })
const action =
  'inline-flex min-h-11 items-center gap-2 rounded-lg px-4 font-semibold transition-colors focus-visible:outline-white'
</script>

<template>
  <div class="flex items-stretch overflow-hidden rounded-xl bg-brand text-white shadow-sm">
    <div class="min-w-0 flex-1 self-center p-6 sm:p-8">
      <h2 class="text-2xl font-bold break-words sm:text-3xl">Bonjour {{ profile.firstName }}</h2>
      <p class="mt-1 text-violet-100">{{ profile.title }}, {{ profile.location }}</p>
      <div class="mt-6 flex flex-wrap gap-3">
        <RouterLink :to="{ name: 'project-new' }" :class="action" class="bg-white text-brand hover:bg-brand-soft">
          <Plus :size="18" aria-hidden="true" /> Ajouter un projet
        </RouterLink>
        <RouterLink :to="{ name: 'profile' }" :class="action" class="bg-white/15 hover:bg-white/25">
          <Pencil :size="18" aria-hidden="true" /> Modifier mon profil
        </RouterLink>
      </div>
    </div>
    <img
      v-if="profile.photo"
      :src="imageUrl(profile.photo.src)"
      alt=""
      class="w-64 shrink-0 object-cover object-[50%_20%] max-md:hidden"
    />
  </div>
</template>

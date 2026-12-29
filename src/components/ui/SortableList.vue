<script setup>
import { computed, ref } from 'vue'
import { Pencil, SearchX, Trash2 } from 'lucide-vue-next'
import EmptyState from './EmptyState.vue'
import IconButton from './IconButton.vue'
import MoveButtons from './MoveButtons.vue'
import SearchField from './SearchField.vue'
import { matches } from '@/utils/text'

/** Liste avec recherche, ordre, modification et suppression. Le slot affiche un élément. */
const props = defineProps({
  items: { type: Array, required: true },
  isBusy: { type: Boolean, default: false },
  searchLabel: { type: String, required: true },
  emptyIcon: { type: [Object, Function], required: true },
  emptyText: { type: String, required: true },
  /** Texte dans lequel chercher ; le premier est le nom de l'élément. */
  textsOf: { type: Function, required: true },
})
defineEmits(['move', 'edit', 'remove'])

const search = ref('')
const isSearching = computed(() => search.value.trim() !== '')
const rows = computed(() =>
  props.items
    .map((item, index) => ({ item, index, texts: props.textsOf(item).map((text) => text ?? '') }))
    .filter(({ texts }) => matches(search.value, ...texts)),
)
</script>

<template>
  <SearchField v-if="items.length > 1" v-model="search" :label="searchLabel" class="mb-4 max-w-md" />
  <EmptyState v-if="!rows.length" :icon="isSearching ? SearchX : emptyIcon">
    {{ isSearching ? 'Aucun résultat.' : emptyText }}
  </EmptyState>
  <ul v-else class="space-y-3 sm:space-y-4">
    <li v-for="{ item, index, texts } in rows" :key="item.id" class="flex flex-wrap items-start gap-x-4 gap-y-2 rounded-xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6"
    >
      <span
        class="grid size-12 shrink-0 place-items-center rounded-lg bg-brand-soft font-bold text-brand"
        aria-hidden="true"
      >
        <slot name="mark" :item="item" />
      </span>
      <div class="min-w-0 flex-1 basis-52"><slot :item="item" /></div>
      <div class="ml-auto flex">
        <MoveButtons
          :name="texts[0]"
          :index="index"
          :count="items.length"
          :disabled="isBusy || isSearching"
          @move="(step) => $emit('move', index, step)"
        />
        <IconButton :icon="Pencil" :label="`Modifier ${texts[0]}`" @click="$emit('edit', item)" />
        <IconButton
          :icon="Trash2"
          :label="`Supprimer ${texts[0]}`"
          danger
          @click="$emit('remove', item, texts[0])"
        />
      </div>
    </li>
  </ul>
</template>

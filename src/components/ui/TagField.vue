<script setup>
import { ref, useId } from 'vue'
import { X } from 'lucide-vue-next'
import FieldFrame from './FieldFrame.vue'

/** Liste de mots : Entrée ou une virgule ajoute le mot écrit. */
defineProps({
  label: { type: String, required: true },
  suggestions: { type: Array, default: () => [] },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
})
const tags = defineModel({ type: Array, required: true })
const id = useId()
const draft = ref('')

function add() {
  const known = new Set(tags.value.map((tag) => tag.toLowerCase()))
  const added = []
  for (const part of draft.value.split(',')) {
    const name = part.trim()
    if (!name || known.has(name.toLowerCase())) continue
    known.add(name.toLowerCase())
    added.push(name)
  }
  if (added.length) tags.value = [...tags.value, ...added]
  draft.value = ''
}

function onKeydown(event) {
  if (event.key !== 'Enter' && event.key !== ',') return
  // Sans mot en attente, Entrée envoie le formulaire comme d'habitude.
  if (event.key === 'Enter' && !draft.value.trim()) return
  event.preventDefault()
  add()
}
</script>

<template>
  <FieldFrame :id="id" :label="label" :hint="hint" :error="error">
    <div
      class="flex min-h-11 flex-wrap items-center gap-2 rounded-lg border bg-white p-1.5 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20"
      :class="error ? 'border-red-600' : 'border-gray-300'"
    >
      <span
        v-for="(tag, index) in tags"
        :key="tag"
        class="flex items-center gap-1 rounded-md bg-brand-soft py-0.5 pr-0.5 pl-2.5 text-sm font-semibold text-brand-dark"
      >
        {{ tag }}
        <button
          type="button"
          class="grid size-7 place-items-center rounded hover:bg-brand/10"
          :aria-label="`Retirer ${tag}`"
          @click="tags = tags.toSpliced(index, 1)"
        >
          <X :size="14" aria-hidden="true" />
        </button>
      </span>
      <input
        :id="id"
        v-model="draft"
        :list="`${id}-list`"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error || hint ? `${id}-help` : undefined"
        maxlength="80"
        class="h-8 min-w-32 flex-1 px-1.5 focus:outline-none"
        @keydown="onKeydown"
        @blur="add"
      />
      <datalist :id="`${id}-list`">
        <option v-for="name in suggestions" :key="name" :value="name" />
      </datalist>
    </div>
  </FieldFrame>
</template>

<script setup>
import { computed, ref, useId } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'
import FieldFrame from './FieldFrame.vue'

defineOptions({ inheritAttrs: false })
const props = defineProps({
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  /** Nombre de lignes : le champ devient une grande zone de texte. */
  rows: { type: Number, default: 0 },
  /** [{ value, label }] : le champ devient une liste de choix. */
  options: { type: Array, default: null },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
})
const model = defineModel({ type: [String, Number], default: '' })

const id = useId()
const isRevealed = ref(false)
const inputType = computed(() => (isRevealed.value ? 'text' : props.type))
const attributes = computed(() => ({
  id,
  'aria-invalid': Boolean(props.error),
  'aria-describedby': props.error || props.hint ? `${id}-help` : undefined,
}))
const look = computed(() => [
  'w-full rounded-lg border bg-white px-3.5 transition-colors hover:border-gray-400 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none',
  props.error ? 'border-red-600' : 'border-gray-300',
])
</script>

<template>
  <FieldFrame :id="id" :label="label" :hint="hint" :error="error">
    <textarea
      v-if="rows"
      v-model="model"
      v-bind="{ ...$attrs, ...attributes }"
      :rows="rows"
      class="block py-2.5 leading-relaxed"
      :class="look"
    />
    <select v-else-if="options" v-model="model" v-bind="{ ...$attrs, ...attributes }" class="h-11 pr-10" :class="look">
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <div v-else class="relative">
      <input
        v-model="model"
        v-bind="{ ...$attrs, ...attributes }"
        :type="inputType"
        class="h-11"
        :class="[look, { 'pr-12': type === 'password' }]"
      />
      <button
        v-if="type === 'password'"
        type="button"
        class="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-gray-500 hover:text-night"
        :aria-label="isRevealed ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
        @click="isRevealed = !isRevealed"
      >
        <component :is="isRevealed ? EyeOff : Eye" :size="19" aria-hidden="true" />
      </button>
    </div>
  </FieldFrame>
</template>

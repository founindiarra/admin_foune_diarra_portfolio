<script setup>
import { computed, ref } from 'vue'
import { Inbox } from 'lucide-vue-next'
import EmptyState from '@/components/ui/EmptyState.vue'
import { formatPeriod, plural } from '@/utils/format'

const props = defineProps({ items: { type: Array, required: true } })

const hovered = ref(null)
const total = computed(() => props.items.reduce((sum, item) => sum + item.count, 0))

/** Graduations entières, quatre au plus. */
const ticks = computed(() => {
  const highest = Math.max(1, ...props.items.map((item) => item.count))
  const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500]
  const step = steps.find((value) => highest / value <= 4) ?? Math.ceil(highest / 4)
  return Array.from({ length: Math.ceil(highest / step) + 1 }, (_, index) => index * step)
})
const top = computed(() => ticks.value.at(-1))

// Sur 30 jours, une date sur sept suffit ; sur 12 mois, une sur deux au téléphone.
const labelStep = computed(() => (props.items.length > 12 ? 7 : 1))
const hasLabel = (index) => (props.items.length - 1 - index) % labelStep.value === 0
const isWideOnly = (index) => props.items.length === 12 && index % 2 === 0

/** L'infobulle reste dans le cadre près des bords. */
const tooltip = computed(() => {
  if (hovered.value === null) return null
  const position = (hovered.value + 0.5) / props.items.length
  const shift = position < 0.2 ? '0%' : position > 0.8 ? '-100%' : '-50%'
  return {
    ...props.items[hovered.value],
    style: { left: `${position * 100}%`, transform: `translateX(${shift})` },
  }
})
</script>

<template>
  <EmptyState v-if="!total" :icon="Inbox">
    Aucun message reçu sur cette période. Les envois du formulaire de contact s'afficheront ici.
  </EmptyState>
  <p v-else class="mb-6 text-sm text-gray-600">
    {{ plural(total, 'message reçu', 'messages reçus') }} sur la période
  </p>

  <div v-if="total" class="flex h-56 pb-7" aria-hidden="true">
    <div class="relative w-7 shrink-0 text-xs text-gray-500">
      <span
        v-for="tick in ticks"
        :key="tick"
        class="absolute left-0 translate-y-1/2 tabular-nums"
        :style="{ bottom: `${(tick / top) * 100}%` }"
      >
        {{ tick }}
      </span>
    </div>
    <div class="relative min-w-0 flex-1" @pointerleave="hovered = null">
      <div
        v-for="tick in ticks"
        :key="tick"
        class="absolute inset-x-0 border-t"
        :class="tick ? 'border-gray-100' : 'border-gray-300'"
        :style="{ bottom: `${(tick / top) * 100}%` }"
      />
      <div class="absolute inset-0 flex">
        <!-- Toute la colonne réagit au survol, même pour une petite barre. -->
        <div
          v-for="(item, index) in items"
          :key="item.date"
          class="relative flex min-w-0 flex-1 items-end justify-center px-px"
          @pointerenter="hovered = index"
          @pointerdown="hovered = index"
        >
          <div
            class="w-full max-w-6 rounded-t-sm transition-colors"
            :class="hovered === index ? 'bg-brand-dark' : 'bg-brand'"
            :style="{ height: `${(item.count / top) * 100}%` }"
          />
          <span
            v-if="hasLabel(index)"
            class="absolute top-full mt-2 text-xs whitespace-nowrap text-gray-500"
            :class="[
              { 'max-sm:hidden': isWideOnly(index) },
              items.length > 12 && index === items.length - 1 ? 'right-0' : '',
            ]"
          >
            {{ formatPeriod(item.date, 'short') }}
          </span>
        </div>
      </div>
      <div
        v-if="tooltip"
        class="pointer-events-none absolute -top-5 z-10 rounded-lg bg-night px-3 py-2 text-sm whitespace-nowrap text-white shadow-lg"
        :style="tooltip.style"
      >
        <strong class="block">{{ plural(tooltip.count, 'message') }}</strong>
        <span class="text-gray-300">{{ formatPeriod(tooltip.date, 'long') }}</span>
      </div>
    </div>
  </div>

  <details v-if="total" class="mt-4 text-sm">
    <summary class="w-fit cursor-pointer rounded font-semibold text-brand">Voir les chiffres</summary>
    <table class="mt-3 w-full max-w-sm text-left">
      <thead class="text-gray-600">
        <tr>
          <th class="py-1.5 font-semibold">Période</th>
          <th class="py-1.5 text-right font-semibold">Messages</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items.filter(({ count }) => count)" :key="item.date" class="border-t border-gray-100">
          <td class="py-1.5">{{ formatPeriod(item.date, 'long') }}</td>
          <td class="py-1.5 text-right tabular-nums">{{ item.count }}</td>
        </tr>
      </tbody>
    </table>
  </details>
</template>

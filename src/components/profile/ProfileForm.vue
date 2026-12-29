<script setup>
import { computed, useTemplateRef } from 'vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import FormActions from '@/components/ui/FormActions.vue'
import FormField from '@/components/ui/FormField.vue'
import { useForm } from '@/composables/useForm'
import { useLeaveGuard } from '@/composables/useLeaveGuard'
import { updateProfile } from '@/services/profileService'
import { imageUrl } from '@/utils/urls'

const props = defineProps({ profile: { type: Object, required: true } })

const element = useTemplateRef('element')
const { form, errorOf, message, isSaving, isDirty, fill, submit } = useForm({
  element,
  success: 'Profil enregistré.',
  // Dans le formulaire, une ligne vide sépare deux paragraphes.
  save: ({ presentation, ...values }) =>
    updateProfile({
      ...values,
      presentation: presentation.split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean),
    }),
})
useLeaveGuard(() => isDirty.value)

const { firstName, lastName, title, location, slogan, tagline, shortIntroduction, presentation } =
  props.profile
fill({
  firstName,
  lastName,
  title,
  location,
  slogan,
  tagline,
  shortIntroduction,
  presentation: presentation.join('\n\n'),
})

const initials = computed(() => ((form.firstName[0] ?? '') + (form.lastName[0] ?? '')).toUpperCase())
</script>

<template>
  <BaseCard title="Informations et textes" description="Votre identité et vos textes, tels qu'ils apparaissent sur le site.">
    <form ref="element" novalidate class="grid gap-5 sm:grid-cols-2" @submit.prevent="submit">
      <FormField v-model="form.firstName" label="Prénom" maxlength="80" :error="errorOf('firstName')" />
      <FormField v-model="form.lastName" label="Nom" maxlength="80" :error="errorOf('lastName')" />
      <FormField v-model="form.title" label="Titre professionnel" maxlength="150" :error="errorOf('title')" />
      <FormField v-model="form.location" label="Localisation" maxlength="150" :error="errorOf('location')" />
      <FormField
        v-model="form.slogan"
        label="Slogan"
        maxlength="150"
        hint="Accueil : chaque mot s'affiche sur sa propre ligne, à côté de la photo."
        :error="errorOf('slogan')"
      />
      <FormField
        v-model="form.tagline"
        label="Phrase d'accroche"
        maxlength="255"
        hint="En haut de la section « À propos »."
        :error="errorOf('tagline')"
      />
      <FormField
        v-model="form.shortIntroduction"
        class="block"
        label="Présentation courte"
        :rows="3"
        maxlength="500"
        hint="Accueil, sous votre titre."
        :error="errorOf('shortIntroduction')"
      />
      <div class="rounded-xl bg-night p-5 text-white" aria-label="Aperçu de l'accueil" role="group">
        <p class="text-xs font-semibold text-brand-light">Aperçu de l'accueil</p>
        <div class="mt-3 flex items-center gap-4">
          <img
            v-if="profile.photo"
            :src="imageUrl(profile.photo.src)"
            alt=""
            class="size-16 shrink-0 rounded-full border-2 border-brand-light object-cover"
          />
          <span v-else class="grid size-16 shrink-0 place-items-center rounded-full bg-brand text-xl font-bold">
            {{ initials }}
          </span>
          <div class="min-w-0">
            <p class="text-xl font-bold break-words">
              {{ form.firstName }} <span class="text-brand-light">{{ form.lastName }}</span>
            </p>
            <p class="text-sm break-words">{{ form.title }}</p>
          </div>
        </div>
        <p class="mt-3 text-sm break-words text-gray-300">{{ form.shortIntroduction }}</p>
      </div>
      <div class="sm:col-span-2">
        <FormField
          v-model="form.presentation"
          label="Présentation détaillée"
          :rows="12"
          hint="Section « À propos ». Laissez une ligne vide entre deux paragraphes (10 au maximum)."
          :error="errorOf('presentation')"
        />
        <FormActions :message="message" :is-saving="isSaving" :is-dirty="isDirty" />
      </div>
    </form>
  </BaseCard>
</template>

<script setup>
import { useTemplateRef } from 'vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import FormActions from '@/components/ui/FormActions.vue'
import FormField from '@/components/ui/FormField.vue'
import { useForm } from '@/composables/useForm'
import { useLeaveGuard } from '@/composables/useLeaveGuard'
import { updateProfile } from '@/services/profileService'

/** Coordonnées et réseaux : le même formulaire sert dans « Mon profil » et « Paramètres ». */
const props = defineProps({ contact: { type: Object, required: true } })

const element = useTemplateRef('element')
const { form, errorOf, message, isSaving, isDirty, fill, submit } = useForm({
  element,
  success: 'Coordonnées enregistrées.',
  save: (contact) => updateProfile({ contact }),
})
useLeaveGuard(() => isDirty.value)
fill(props.contact)
</script>

<template>
  <BaseCard
    title="Coordonnées et réseaux sociaux"
    description="Un champ vide affiche « Bientôt disponible » dans la section Contact du site."
  >
    <form ref="element" novalidate class="grid gap-5 sm:grid-cols-2" @submit.prevent="submit">
      <FormField
        v-model="form.email"
        label="Adresse e-mail"
        type="email"
        maxlength="190"
        :error="errorOf('contact.email')"
      />
      <FormField
        v-model="form.whatsapp"
        label="Téléphone (WhatsApp)"
        type="tel"
        maxlength="40"
        hint="Avec l'indicatif du pays, par exemple +225."
        :error="errorOf('contact.whatsapp')"
      />
      <FormField
        v-model="form.linkedin"
        label="Lien LinkedIn"
        type="url"
        maxlength="500"
        hint="Adresse complète, commençant par https://"
        :error="errorOf('contact.linkedin')"
      />
      <FormField
        v-model="form.github"
        label="Lien GitHub"
        type="url"
        maxlength="500"
        hint="Adresse complète, commençant par https://"
        :error="errorOf('contact.github')"
      />
      <FormActions class="sm:col-span-2" :message="message" :is-saving="isSaving" :is-dirty="isDirty" />
    </form>
  </BaseCard>
</template>

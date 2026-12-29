<script setup>
import { useTemplateRef } from 'vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import FormActions from '@/components/ui/FormActions.vue'
import FormField from '@/components/ui/FormField.vue'
import { useForm } from '@/composables/useForm'
import { useAuthStore } from '@/stores/auth'
import { ApiError } from '@/services/http'

const auth = useAuthStore()
const element = useTemplateRef('element')
const empty = { currentPassword: '', newPassword: '', confirmation: '' }

const { form, errorOf, message, isSaving, fill, submit } = useForm({
  element,
  success: 'Mot de passe changé.',
  save({ confirmation, ...passwords }) {
    if (confirmation !== passwords.newPassword) {
      const text = 'Les deux mots de passe sont différents.'
      throw new ApiError(text, { fields: { confirmation: text } })
    }
    return auth.changePassword(passwords)
  },
})
fill(empty)

async function save() {
  if (await submit()) fill(empty)
}
</script>

<template>
  <BaseCard title="Mot de passe" description="Vos autres appareils seront déconnectés.">
    <form ref="element" novalidate class="space-y-5" @submit.prevent="save">
      <input type="text" :value="auth.email" autocomplete="username" class="hidden" readonly />
      <FormField
        v-model="form.currentPassword"
        label="Mot de passe actuel"
        type="password"
        autocomplete="current-password"
        :error="errorOf('currentPassword')"
      />
      <FormField
        v-model="form.newPassword"
        label="Nouveau mot de passe"
        type="password"
        autocomplete="new-password"
        hint="12 caractères minimum."
        :error="errorOf('newPassword')"
      />
      <FormField
        v-model="form.confirmation"
        label="Le nouveau, encore une fois"
        type="password"
        autocomplete="new-password"
        :error="errorOf('confirmation')"
      />
      <FormActions :message="message" :is-saving="isSaving" label="Changer le mot de passe" />
    </form>
  </BaseCard>
</template>

<script setup>
import ContactForm from '@/components/profile/ContactForm.vue'
import PasswordForm from '@/components/settings/PasswordForm.vue'
import SiteTextsForm from '@/components/settings/SiteTextsForm.vue'
import PageState from '@/components/ui/PageState.vue'
import { useProfile } from '@/composables/useProfile'

const { profile, error, load } = useProfile()
</script>

<template>
  <PageState :is-ready="profile !== null" :error="error" @retry="load">
    <div class="grid gap-4 sm:gap-6">
      <SiteTextsForm />
      <div class="grid items-start gap-4 sm:gap-6 xl:grid-cols-[1.6fr_1fr]">
        <ContactForm :contact="profile.contact" />
        <PasswordForm />
      </div>
    </div>
  </PageState>
</template>

<script setup>
import ContactForm from '@/components/profile/ContactForm.vue'
import CvCard from '@/components/profile/CvCard.vue'
import MilestonesCard from '@/components/profile/MilestonesCard.vue'
import PhotoCard from '@/components/profile/PhotoCard.vue'
import ProfileForm from '@/components/profile/ProfileForm.vue'
import PageState from '@/components/ui/PageState.vue'
import { useProfile } from '@/composables/useProfile'

const { profile, error, load } = useProfile()
</script>

<template>
  <PageState :is-ready="profile !== null" :error="error" @retry="load">
    <div class="grid items-start gap-4 sm:gap-6 xl:grid-cols-[1.6fr_1fr]">
      <div class="grid min-w-0 gap-4 sm:gap-6">
        <ProfileForm :profile="profile" />
        <ContactForm :contact="profile.contact" />
      </div>
      <div class="grid min-w-0 gap-4 sm:gap-6">
        <PhotoCard :photo="profile.photo" :name="profile.name" @change="profile = $event" />
        <CvCard :url="profile.cvUrl" @change="profile = $event" />
        <MilestonesCard />
      </div>
    </div>
  </PageState>
</template>

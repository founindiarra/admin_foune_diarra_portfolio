<script setup>
import { onMounted, ref, useTemplateRef } from 'vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import FormActions from '@/components/ui/FormActions.vue'
import FormField from '@/components/ui/FormField.vue'
import PageState from '@/components/ui/PageState.vue'
import { useForm } from '@/composables/useForm'
import { useLeaveGuard } from '@/composables/useLeaveGuard'
import { getSiteTexts, saveSiteTexts } from '@/services/siteTextsService'

const sections = [
  { name: 'about', label: 'À propos' },
  { name: 'skills', label: 'Compétences' },
  { name: 'projects', label: 'Projets' },
  { name: 'experiences', label: 'Expériences' },
  { name: 'education', label: 'Formations' },
  { name: 'contact', label: 'Contact' },
]

const element = useTemplateRef('element')
const { form, errorOf, message, isSaving, isDirty, fill, submit } = useForm({
  element,
  save: saveSiteTexts,
  success: 'Textes du site enregistrés.',
})
useLeaveGuard(() => isDirty.value)

const isReady = ref(false)
const error = ref('')
async function load() {
  error.value = ''
  try {
    fill(await getSiteTexts())
    isReady.value = true
  } catch (reason) {
    error.value = reason.message
  }
}
onMounted(load)

// Le nom de chaque partie se place à gauche de ses champs sur grand écran.
const part = 'grid gap-x-8 gap-y-4 border-t border-gray-200 pt-6 lg:grid-cols-[13rem_minmax(0,1fr)]'
</script>

<template>
  <BaseCard title="Textes du site" description="Les titres, les boutons et les phrases du site public.">
    <PageState :is-ready="isReady" :error="error" @retry="load">
      <form ref="element" novalidate class="space-y-6" @submit.prevent="submit">
        <div role="group" :aria-label="'Google et onglet du navigateur'" :class="part">
          <h3 class="font-bold">Google et onglet du navigateur</h3>
          <div class="grid gap-5">
            <FormField v-model="form.seoTitle" label="Titre du site" maxlength="100" :error="errorOf('seoTitle')" />
            <FormField
              v-model="form.seoDescription"
              label="Description du site"
              :rows="3"
              maxlength="300"
              :error="errorOf('seoDescription')"
            />
          </div>
        </div>

        <div role="group" :aria-label="'Accueil et boutons'" :class="part">
          <h3 class="font-bold">Accueil et boutons</h3>
          <div class="grid gap-5">
            <div class="grid gap-5 sm:grid-cols-2">
              <FormField
                v-model="form.homeLabel"
                label="Nom dans le menu"
                maxlength="30"
                :error="errorOf('homeLabel')"
              />
              <FormField
                v-model="form.homeProjectsButton"
                label="Bouton vers les projets"
                maxlength="40"
                :error="errorOf('homeProjectsButton')"
              />
              <FormField
                v-model="form.homeContactButton"
                label="Bouton vers le contact"
                maxlength="40"
                :error="errorOf('homeContactButton')"
              />
              <FormField
                v-model="form.cvButton"
                label="Bouton du CV"
                maxlength="40"
                :error="errorOf('cvButton')"
              />
            </div>
          </div>
        </div>

        <div v-for="section in sections" :key="section.name" role="group" :aria-label="`Section ${section.label}`" :class="part">
          <h3 class="font-bold">Section {{ section.label }}</h3>
          <div class="grid gap-5">
            <div class="grid gap-5 sm:grid-cols-3">
              <FormField
                v-model="form[`${section.name}Label`]"
                label="Nom dans le menu"
                maxlength="30"
                :error="errorOf(`${section.name}Label`)"
              />
              <FormField
                v-model="form[`${section.name}Title`]"
                label="Début du titre"
                maxlength="40"
                :error="errorOf(`${section.name}Title`)"
              />
              <FormField
                v-model="form[`${section.name}Accent`]"
                label="Fin du titre, en violet"
                maxlength="40"
                :error="errorOf(`${section.name}Accent`)"
              />
            </div>
            <div v-if="section.name === 'contact'" class="grid gap-5">
              <FormField
                v-model="form.contactIntroduction"
                label="Texte d'introduction"
                :rows="3"
                maxlength="500"
                :error="errorOf('contactIntroduction')"
              />
              <FormField
                v-model="form.contactClosing"
                label="Phrase manuscrite"
                maxlength="120"
                :error="errorOf('contactClosing')"
              />
            </div>
          </div>
        </div>

        <div role="group" :aria-label="'Pied de page'" :class="part">
          <h3 class="font-bold">Pied de page</h3>
          <div class="grid gap-5">
            <FormField
              v-model="form.footerMessage"
              label="Message aux visiteurs"
              maxlength="120"
              :error="errorOf('footerMessage')"
            />
          </div>
        </div>
        <FormActions :message="message" :is-saving="isSaving" :is-dirty="isDirty" />
      </form>
    </PageState>
  </BaseCard>
</template>

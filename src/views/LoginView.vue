<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import photo from '@/assets/images/connexion.webp'
import AppButton from '@/components/ui/AppButton.vue'
import BrandMark from '@/components/ui/BrandMark.vue'
import FormField from '@/components/ui/FormField.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = reactive({ email: '', password: '' })
const errors = ref({})
const message = ref('')
const isLoading = ref(false)

async function submit() {
  message.value = ''
  errors.value = {}
  if (!form.email.trim()) errors.value.email = 'Indiquez votre adresse e-mail.'
  if (!form.password) errors.value.password = 'Indiquez votre mot de passe.'
  if (Object.keys(errors.value).length) return

  isLoading.value = true
  try {
    await auth.login(form)
    const back = route.query.retour
    await router.push(typeof back === 'string' && back.startsWith('/') ? back : { name: 'home' })
  } catch (error) {
    errors.value = error.fields ?? {}
    message.value = error.message
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="grid min-h-dvh bg-white max-lg:grid-rows-[auto_1fr] lg:grid-cols-[1.1fr_1fr]">
    <div class="relative isolate flex min-h-64 flex-col sm:min-h-96 justify-end overflow-hidden bg-night text-white lg:m-3 lg:rounded-xl">
      <img
        :src="photo"
        alt=""
        class="absolute inset-0 -z-10 size-full object-cover object-[40%_18%] sm:object-[40%_10%] lg:object-[45%_0%]"
      />
      <!-- Le bas de la photo s'assombrit pour que le nom reste lisible. -->
      <div class="bg-linear-to-t from-night via-night/75 to-transparent px-6 pt-24 pb-6 sm:px-10 lg:px-12 lg:pt-56 lg:pb-12">
        <p class="text-4xl leading-none font-extrabold tracking-tight lg:text-6xl">Foune Diarra</p>
        <p class="mt-2 text-gray-200 lg:mt-4 lg:text-lg">Développeuse Web & Mobile</p>
      </div>
    </div>

    <div class="grid place-items-center px-6 py-10 max-lg:items-start sm:px-10 sm:max-lg:pt-20">
      <div class="w-full max-w-sm">
        <BrandMark class="mb-6 size-12 max-lg:hidden" />
        <h1 class="text-3xl font-bold">Connexion</h1>
        <p class="mt-2 text-gray-600">Gérez le contenu de votre portfolio.</p>

        <form class="mt-8 space-y-5" novalidate @submit.prevent="submit">
          <FormField
            v-model="form.email"
            label="Adresse e-mail"
            type="email"
            autocomplete="username"
            autofocus
            :error="errors.email"
          />
          <FormField
            v-model="form.password"
            label="Mot de passe"
            type="password"
            autocomplete="current-password"
            :error="errors.password"
          />
          <p v-if="message" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {{ message }}
          </p>
          <AppButton type="submit" class="w-full" :loading="isLoading">Se connecter</AppButton>
        </form>
      </div>
    </div>
  </main>
</template>

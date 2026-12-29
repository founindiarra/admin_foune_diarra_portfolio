<script setup>
import { RouterView } from 'vue-router'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import ToastList from '@/components/ui/ToastList.vue'
</script>

<template>
  <RouterView />
  <ConfirmDialog />
  <ToastList />
</template>

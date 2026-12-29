import { createRouter, createWebHistory } from 'vue-router'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { connectSession } from '@/services/http'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toasts'
import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import { menu } from './menu'

// Chaque page est chargée seulement quand on l'ouvre.
const pages = {
  home: HomeView,
  profile: () => import('@/views/ProfileView.vue'),
  skills: () => import('@/views/SkillsView.vue'),
  projects: () => import('@/views/ProjectsView.vue'),
  experiences: () => import('@/views/ExperiencesView.vue'),
  education: () => import('@/views/EducationView.vue'),
  messages: () => import('@/views/MessagesView.vue'),
  settings: () => import('@/views/SettingsView.vue'),
}
const ProjectEditView = () => import('@/views/ProjectEditView.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/connexion', name: 'login', component: LoginView, meta: { title: 'Connexion' } },
    {
      path: '/',
      component: DashboardLayout,
      // `menu` : rubrique mise en valeur dans le menu.
      children: [
        ...menu.map(({ name, path, label }) => ({
          name,
          path,
          component: pages[name],
          meta: { title: label, menu: name },
        })),
        {
          name: 'project-new',
          path: 'projets/nouveau',
          component: ProjectEditView,
          meta: { title: 'Nouveau projet', menu: 'projects' },
        },
        {
          name: 'project-edit',
          path: 'projets/:id(\\d+)',
          component: ProjectEditView,
          meta: { title: 'Modifier un projet', menu: 'projects' },
        },
      ],
    },
    { path: '/:unknown(.*)*', redirect: { name: 'home' } },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

function endSession() {
  useAuthStore().clear()
  useToastStore().info('Votre session a expiré. Reconnectez-vous.')
}

connectSession({
  getToken: () => useAuthStore().token,
  onExpired() {
    endSession()
    const { fullPath } = router.currentRoute.value
    router.push({ name: 'login', query: { retour: fullPath } })
  },
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (auth.isExpired()) endSession()
  if (to.name === 'login') return auth.isLoggedIn ? { name: 'home' } : true
  return auth.isLoggedIn || { name: 'login', query: to.path === '/' ? {} : { retour: to.fullPath } }
})

router.afterEach((to) => {
  document.title = `${to.meta.title} · Portfolio`
})

export default router

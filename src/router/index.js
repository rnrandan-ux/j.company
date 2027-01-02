import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      redirect: { name: 'home', hash: '#sobre' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) {
      const element = document.getElementById(to.hash.slice(1))
      if (element) {
        const top = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
        return { el: element, top }
      }
    }
    if (to.path !== from.path) return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = to.name === 'not-found' ? 'Página não encontrada | Juri Company' : 'Juri Company | Advocacia'
})

export default router

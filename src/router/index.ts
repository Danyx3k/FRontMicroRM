import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { public: true }
    },
    {
      path: '/callback',
      name: 'callback',
      component: () => import('../views/CallbackView.vue'),
      meta: { public: true }
    },
    {
      path: '/',
      component: () => import('../layouts/AppShell.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          redirect: { name: 'pacientes' }
        },
        {
          path: 'pacientes',
          name: 'pacientes',
          component: () => import('../views/PacientesView.vue')
        },
        {
          path: 'muestras',
          name: 'muestras',
          component: () => import('../views/MuestrasView.vue')
        },
        {
          path: 'listado',
          name: 'pacientesConMuestras',
          component: () => import('../views/ListadoPacientesMuestrasView.vue')
        }
      ]
    }
  ]
})

export default router

import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/roadmap'
    },
    {
      path: '/kanban',
      name: 'kanban',
      component: () => import('@/views/KanbanView.vue')
    },
    {
      path: '/metrics',
      name: 'metrics',
      component: () => import('@/views/MetricsView.vue')
    },
    {
      path: '/collaborators',
      name: 'collaborators',
      component: () => import('@/views/CollaboratorsView.vue')
    },
    {
      path: '/good-first-issues',
      name: 'good-first-issues',
      component: () => import('@/views/GoodFirstIssuesView.vue')
    },
    {
      path: '/roadmap',
      name: 'roadmap',
      component: () => import('@/views/RoadmapView.vue')
    }
  ]
});

export default router;
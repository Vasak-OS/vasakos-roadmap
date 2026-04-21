<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import githubData from '@/data.json';

import AppSidebar from '@/components/layout/AppSidebar.vue';

const projects = ref(githubData.projects || []);
const activeProjectId = ref<string | null>(projects.value.length > 0 ? projects.value[0].id : null);
const router = useRouter();
const route = useRoute();

const activeProjectData = computed(() => {
  return projects.value.find((p: any) => p.id === activeProjectId.value) || null;
});

const activeTab = computed(() => String(route.name ?? 'kanban'));

const theme = ref<'light' | 'dark'>('light');

const applyTheme = (nextTheme: 'light' | 'dark') => {
  theme.value = nextTheme;
  document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  localStorage.setItem('theme', nextTheme);
};

const toggleTheme = () => {
  applyTheme(theme.value === 'dark' ? 'light' : 'dark');
};

onMounted(() => {
  const savedTheme = localStorage.getItem('theme');
  const preferredDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : preferredDark ? 'dark' : 'light');
});

const handleProjectSelect = (id: string) => {
  activeProjectId.value = id;
};

const handleTabChange = (tabId: string) => {
  if (route.name !== tabId) {
    router.push({ name: tabId });
  }
};
</script>

<template>
  <div class="app-shell font-sans antialiased">
    <AppSidebar
      :projects="projects"
      :activeProjectId="activeProjectId"
      :activeTab="activeTab"
      :theme="theme"
      @select-project="handleProjectSelect"
      @change-tab="handleTabChange"
      @toggle-theme="toggleTheme"
    />

    <main class="app-shell__main">
      <router-view v-slot="{ Component }">
        <Transition name="view-change" mode="out-in">
          <KeepAlive>
            <component :is="Component" :key="route.fullPath" :project="activeProjectData" />
          </KeepAlive>
        </Transition>
      </router-view>
    </main>
  </div>
</template>

<style>
#app {
  width: 100% !important;
  max-width: 100% !important;
  border: none !important;
  display: block !important;
}

.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.5rem;
  overflow: hidden;
}

.app-shell__main {
  min-height: 0;
  flex: 1;
  overflow: hidden;
  border: 1px solid var(--color-ui-border);
  border-radius: var(--radius-corner);
  background: color-mix(in srgb, var(--color-ui-bg) 82%, transparent);
}

@media (min-width: 768px) {
  .app-shell {
    flex-direction: row;
  }

  .app-shell__main {
    flex: 1;
  }
}

.view-change-enter-active,
.view-change-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.view-change-enter-from,
.view-change-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>

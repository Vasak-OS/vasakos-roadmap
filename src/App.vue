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
  <div class="min-h-screen flex flex-col gap-3 p-2 overflow-hidden font-sans antialiased md:h-screen md:flex-row md:gap-0 md:p-0">
    <AppSidebar
      :projects="projects"
      :activeProjectId="activeProjectId"
      :activeTab="activeTab"
      :theme="theme"
      @select-project="handleProjectSelect"
      @change-tab="handleTabChange"
      @toggle-theme="toggleTheme"
    />

    <main class="min-h-0 flex-1 overflow-hidden md:h-screen md:overflow-y-auto md:overflow-x-hidden p-2 pl-0">
      <router-view v-slot="{ Component }">
        <Transition
          mode="out-in"
          enter-active-class="transition-all duration-200 ease-out"
          enter-from-class="opacity-0 translate-y-2"
          leave-active-class="transition-all duration-200 ease-in"
          leave-to-class="opacity-0 translate-y-2"
        >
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
</style>

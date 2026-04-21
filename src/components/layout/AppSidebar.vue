<script setup lang="ts">
import { computed, ref } from 'vue';
import Tabs from '@/components/Tabs.vue';

const props = defineProps<{
  projects: any[];
  activeProjectId: string | null;
  activeTab: string;
  theme: 'light' | 'dark';
}>();

const emit = defineEmits<{
  (event: 'select-project', projectId: string): void;
  (event: 'change-tab', tabId: string): void;
  (event: 'toggle-theme'): void;
}>();

const mobileMenuOpen = ref(false);

const globalStats = computed(() => {
  let totalTasks = 0;
  let totalDone = 0;

  props.projects.forEach((project) => {
    project.items.forEach((item: any) => {
      totalTasks++;
      if (item.status?.toLowerCase() === 'done' || item.githubState === 'MERGED' || item.githubState === 'CLOSED') {
        totalDone++;
      }
    });
  });

  const progress = totalTasks === 0 ? 0 : Math.round((totalDone / totalTasks) * 100);
  return { totalTasks, totalDone, progress };
});

const handleSelectProject = (projectId: string) => {
  emit('select-project', projectId);
  mobileMenuOpen.value = false;
};

const handleChangeTab = (tabId: string) => {
  emit('change-tab', tabId);
  mobileMenuOpen.value = false;
};
</script>

<template>
  <aside class="app-sidebar md:h-screen pb-4 ">
    <div class="app-sidebar__desktop hidden md:flex h-full flex-col justify-between bg-ui-bg border-r border-ui-border rounded-corner">
      <div>
        <div class="px-4 py-6 flex items-center gap-3">
          <img src="https://os.vasak.net.ar/img/logo.svg" alt="Vasak OS" class="w-14 h-14" />
          <div>
            <h1 class="text-lg font-semibold !m-0 !tracking-normal">Vasak OS</h1>
            <p class="text-xs text-tx-muted">Roadmap & Progress Tracker</p>
          </div>
        </div>

        <div class="px-4 pb-4">
          <button
            type="button"
            @click="emit('toggle-theme')"
            class="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md border border-ui-border bg-ui-bg/80 text-tx-main hover:text-secondary hover:border-secondary transition-all duration-300"
          >
            <font-awesome-icon :icon="theme === 'dark' ? ['fas', 'sun'] : ['fas', 'moon']" class="h-4 w-4" />
            <span>{{ theme === 'dark' ? 'Tema claro' : 'Tema oscuro' }}</span>
          </button>
        </div>
        
      </div>

      <Tabs :activeTab="activeTab" @change="handleChangeTab" />

      <div>
        <div class="px-4 py-4 border-t border-ui-border">
          <div class="flex items-center justify-between gap-3 mb-3">
            <span class="text-xs font-semibold text-tx-main uppercase tracking-wider">Global Progress</span>
            <span class="font-mono text-sm font-bold">{{ globalStats.progress }}%</span>
          </div>
          <div class="w-full bg-ui-surface h-2.5 rounded-full overflow-hidden mb-3">
            <div
              class="h-full bg-gradient-to-br from-secondary to-primary transition-all duration-500 ease-out"
              :style="{ width: `${globalStats.progress}%` }"
            ></div>
          </div>
          <p class="text-xs text-tx-muted mb-0">
            {{ globalStats.totalDone }} / {{ globalStats.totalTasks }} tasks done
          </p>
        </div>
        
        <div class="px-4 py-6 border-t border-ui-border">
            <h3 class="px-3 text-xs font-semibold text-tx-main uppercase tracking-wider mb-3">Projects</h3>
            <div class="flex flex-col space-y-1">
            <button
                v-for="project in projects"
                :key="project.id"
                class="w-full text-left px-3 py-2 text-sm rounded-corner transition-all duration-300 font-medium"
                :class="[
                activeProjectId === project.id
                    ? 'bg-primary text-tx-on-primary shadow-sm border border-secondary'
                    : 'bg-transparent text-tx-main hover:bg-ui-surface hover:text-tx-h border border-transparent'
                ]"
                @click="handleSelectProject(project.id)"
            >
                <span class="truncate block w-full">{{ project.title }}</span>
            </button>
            </div>
        </div>
      </div>
    </div>

    <div class="app-sidebar__mobile md:hidden">
      <div class="flex items-center justify-between gap-3 px-4 py-4 border border-ui-border rounded-corner bg-ui-bg/85 backdrop-blur-sm">
        <div class="flex items-center gap-3 min-w-0">
          <img src="https://os.vasak.net.ar/img/logo.svg" alt="Vasak OS" class="w-11 h-11 flex-shrink-0" />
          <div class="min-w-0">
            <h1 class="text-base font-semibold !m-0 !tracking-normal">Vasak OS</h1>
            <p class="text-xs text-tx-muted truncate">Roadmap & Progress Tracker</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="emit('toggle-theme')"
            class="inline-flex h-10 w-10 items-center justify-center rounded-md border border-ui-border bg-ui-bg/80 text-tx-main"
            :aria-label="theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
          >
            <font-awesome-icon :icon="theme === 'dark' ? ['fas', 'sun'] : ['fas', 'moon']" class="h-4 w-4" />
          </button>

          <button
            type="button"
            class="inline-flex h-10 items-center justify-center rounded-md border border-ui-border bg-ui-bg/80 px-3 text-sm font-medium text-tx-main"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            {{ mobileMenuOpen ? 'Cerrar' : 'Menú' }}
          </button>
        </div>
      </div>

      <div v-show="mobileMenuOpen" class="mt-3 space-y-3">
        <div class="border border-ui-border rounded-corner bg-ui-bg/85 backdrop-blur-sm">
          <Tabs :activeTab="activeTab" @change="handleChangeTab" />
        </div>

        <div class="border border-ui-border rounded-corner bg-ui-bg/85 backdrop-blur-sm px-4 py-4">
          <div class="flex items-center justify-between gap-3 mb-3">
            <span class="text-xs font-semibold text-tx-main uppercase tracking-wider">Projects</span>
            <span class="font-mono text-xs text-tx-muted">{{ globalStats.progress }}%</span>
          </div>
          <div class="flex gap-2 overflow-x-auto pb-1">
            <button
              v-for="project in projects"
              :key="project.id"
              class="shrink-0 px-3 py-2 text-sm rounded-corner border transition-all duration-300 font-medium"
              :class="[
                activeProjectId === project.id
                  ? 'bg-primary text-tx-on-primary border-secondary'
                  : 'bg-transparent text-tx-main border-ui-border hover:border-secondary hover:text-secondary'
              ]"
              @click="handleSelectProject(project.id)"
            >
              {{ project.title }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.app-sidebar {
  width: 100%;
}

@media (min-width: 768px) {
  .app-sidebar {
    width: 18.5rem;
    flex-shrink: 0;
  }
}
</style>

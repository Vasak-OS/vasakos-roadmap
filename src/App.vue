<script setup lang="ts">
import { ref, computed } from 'vue';
import githubData from '@/data.json';

import HeaderMetrics from '@/components/HeaderMetrics.vue';
import BoardSelector from '@/components/BoardSelector.vue';
import Tabs from '@/components/Tabs.vue';
import KanbanView from '@/views/KanbanView.vue';
import MetricsView from '@/views/MetricsView.vue';
import CollaboratorsView from '@/views/CollaboratorsView.vue';

const projects = ref(githubData.projects || []);
const activeProjectId = ref<string | null>(projects.value.length > 0 ? projects.value[0].id : null);
const activeTab = ref('kanban');

const activeProjectData = computed(() => {
  return projects.value.find((p: any) => p.id === activeProjectId.value) || null;
});

const handleProjectSelect = (id: string) => {
  activeProjectId.value = id;
};

const handleTabChange = (tabId: string) => {
  activeTab.value = tabId;
};
</script>

<template>
  <div class="min-h-screen bg-[var(--bg)] text-[var(--text)] font-sans antialiased flex flex-col">
    <HeaderMetrics :projectsData="projects" />
    
    <main class="flex-1 flex flex-col mt-0">
      <BoardSelector 
        :projects="projects"
        :activeProjectId="activeProjectId"
        @select="handleProjectSelect"
      />
      
      <Tabs :activeTab="activeTab" @change="handleTabChange" />
      
      <div class="flex-1 bg-[var(--bg)] overflow-hidden relative">
        <KeepAlive>
          <component 
            :is="activeTab === 'kanban' ? KanbanView : activeTab === 'metrics' ? MetricsView : CollaboratorsView"
            :project="activeProjectData"
          />
        </KeepAlive>
      </div>
    </main>
  </div>
</template>

<style>
/* Remove the hardcoded #app max-width from old styles if present that breaks full width */
#app {
  width: 100% !important;
  max-width: 100% !important;
  border: none !important;
  display: block !important;
}
</style>

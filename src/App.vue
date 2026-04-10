<script setup lang="ts">
import { ref, computed } from 'vue';
import githubData from '@/data.json';

import BoardSelector from '@/components/BoardSelector.vue';
import Tabs from '@/components/Tabs.vue';
import KanbanView from '@/views/KanbanView.vue';
import MetricsView from '@/views/MetricsView.vue';
import CollaboratorsView from '@/views/CollaboratorsView.vue';
import GoodFirstIssuesView from '@/views/GoodFirstIssuesView.vue';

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
  <div class="h-screen font-sans antialiased flex flex-col overflow-hidden">
    
    <div class="flex flex-1 overflow-hidden p-2">
      <aside
        class="w-74 h-[calc(100vh-16px)] flex-shrink-0 border border-ui-border bg-ui-bg/80 rounded-corner flex flex-col overflow-y-auto justify-between">
        <Tabs :activeTab="activeTab" @change="handleTabChange" />
        <BoardSelector 
          :projects="projects"
          :activeProjectId="activeProjectId"
          @select="handleProjectSelect"
        />
      </aside>
      
      <main class="flex-1 overflow-y-auto overflow-x-hidden relative">
        <Transition name="view-change" mode="out-in">
          <KeepAlive>
            <component 
              :is="activeTab === 'kanban' ? KanbanView : activeTab === 'metrics' ? MetricsView : activeTab === 'collaborators' ? CollaboratorsView : GoodFirstIssuesView"
              :key="activeTab"
              :project="activeProjectData"
            />
          </KeepAlive>
        </Transition>
      </main>
    </div>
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

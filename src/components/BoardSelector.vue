<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  projects: any[];
  activeProjectId: string | null;
}>();

const globalStats = computed(() => {
  let totalTasks = 0;
  let totalDone = 0;

  props.projects.forEach(p => {
    p.items.forEach((item: any) => {
      totalTasks++;
      if (item.status.toLowerCase() === 'done' || item.githubState === 'MERGED' || item.githubState === 'CLOSED') {
        totalDone++;
      }
    });
  });

  const progress = totalTasks === 0 ? 0 : Math.round((totalDone / totalTasks) * 100);
  return { totalTasks, totalDone, progress };
});


defineEmits(['select']);
</script>

<template>
  <div>
    <div class="px-4 py-6 flex items-center gap-6">
      <div class="flex flex-col items-center">
        <span class="text-xs uppercase tracking-wider opacity-70 mb-1">Global Progress</span>
        <div class="flex items-center gap-2">
          <div class="w-24 bg-ui-surface h-2.5 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-br from-secondary to-primary transition-all duration-500 ease-out"
              :style="{ width: `${globalStats.progress}%` }"></div>
          </div>
          <span class="font-mono text-sm font-bold">{{ globalStats.progress }}%</span>
        </div>
      </div>

      <div class="w-px h-8 bg-ui-border"></div>

      <div class="flex flex-col items-center">
        <span class="text-xs uppercase tracking-wider opacity-70 mb-1">Tasks Done</span>
        <span class="font-mono text-sm font-bold">{{ globalStats.totalDone }} / {{ globalStats.totalTasks }}</span>
      </div>
    </div>
    <div class="px-4 py-6 border-t border-ui-border">
      <h3 class="px-3 text-xs font-semibold text-tx-main uppercase tracking-wider mb-3">Projects</h3>
      <div class="flex flex-col space-y-1">
        <button v-for="project in projects" :key="project.id"
          class="w-full text-left px-3 py-2 text-sm rounded-corner transition-all duration-300 font-medium" :class="[
            activeProjectId === project.id
              ? 'bg-primary text-tx-on-primary shadow-sm border border-secondary'
              : 'bg-transparent text-tx-main hover:bg-ui-surface hover:text-tx-h border border-transparent'
]" @click="$emit('select', project.id)">
          <span class="truncate block w-full">{{ project.title }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  height: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: var(--text);
}
</style>

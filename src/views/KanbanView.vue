<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  project: any;
}>();

const columns = computed(() => {
  if (!props.project) return [];
  
  // Find all unique statuses
  const statuses = new Set<string>();
  props.project.items.forEach((item: any) => {
    statuses.add(item.status);
  });
  
  // Sort statuses somewhat logically if possible, otherwise alphabetical
  const order = ['Todo', 'In Progress', 'In Review', 'Done', 'No Status'];
  const sortedStatuses = Array.from(statuses).sort((a, b) => {
    const iA = order.indexOf(a);
    const iB = order.indexOf(b);
    if (iA !== -1 && iB !== -1) return iA - iB;
    if (iA !== -1) return -1;
    if (iB !== -1) return 1;
    return a.localeCompare(b);
  });

  return sortedStatuses.map(status => ({
    name: status,
    items: props.project.items.filter((i: any) => i.status === status)
  }));
});

</script>

<template>
  <div v-if="project" class="flex gap-6 p-8 overflow-x-auto min-h-[500px] h-full items-start kanban-scroll">
    <div 
      v-for="col in columns" 
      :key="col.name"
      class="flex-shrink-0 w-80 bg-[var(--social-bg)] rounded-xl border border-[var(--border)] max-h-full flex flex-col"
    >
      <div class="px-4 py-3 flex items-center justify-between border-b border-[var(--border)]">
        <h3 class="font-medium text-[var(--text-h)] flex items-center gap-2 m-0 text-[15px]">
          <span 
            class="w-3 h-3 rounded-full block border"
            :class="{
              'bg-purple-500 border-purple-600': col.name === 'Todo',
              'bg-blue-500 border-blue-600': col.name === 'In Progress',
              'bg-green-500 border-green-600': col.name === 'Done' || col.name === 'Closed',
              'bg-gray-500 border-gray-600': !['Todo', 'In Progress', 'Done', 'Closed'].includes(col.name)
            }"
          ></span>
          {{ col.name }}
        </h3>
        <span class="counter !mb-0 !text-xs !py-0.5 !px-2">{{ col.items.length }}</span>
      </div>
      
      <div class="p-3 overflow-y-auto flex-1 custom-scrollbar space-y-3">
        <div 
          v-for="item in col.items" 
          :key="item.id"
          class="bg-[var(--bg)] border border-[var(--border)] p-3.5 rounded-lg shadow-sm hover:border-[var(--accent-border)] hover:shadow-md transition-all cursor-pointer group relative"
        >
          <div class="flex justify-between items-start gap-2 mb-2">
            <a :href="item.url" target="_blank" class="text-[14px] leading-snug font-medium text-[var(--text-h)] hover:text-[var(--accent)] transition-colors no-underline line-clamp-3">
              {{ item.title }}
            </a>
          </div>
          
          <div class="flex flex-wrap gap-1.5 mb-3">
            <span 
              v-for="label in item.labels" 
              :key="label.name"
              class="px-2 py-0.5 text-[10px] font-bold rounded-full border border-black/10 dark:border-white/10 flex items-center gap-1.5"
              :style="{ backgroundColor: `#${label.color}20`, color: `var(--text-h)` }"
            >
             <span class="w-1.5 h-1.5 rounded-full" :style="{ backgroundColor: `#${label.color}` }"></span>
             {{ label.name }}
            </span>
          </div>
          
          <div class="flex justify-between items-center mt-auto">
            <span class="text-xs font-mono text-[var(--text)] opacity-70">#{{ item.number }}</span>
            <div class="flex -space-x-2 overflow-hidden">
              <img 
                v-for="user in item.assignees" 
                :key="user.login"
                :src="user.avatarUrl" 
                :title="user.login"
                class="inline-block h-6 w-6 rounded-full ring-2 ring-[var(--bg)]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="flex justify-center items-center h-64 text-[var(--text)]">
    No project selected or data available.
  </div>
</template>

<style scoped>
.kanban-scroll::-webkit-scrollbar,
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.kanban-scroll::-webkit-scrollbar-track,
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.kanban-scroll::-webkit-scrollbar-thumb,
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 6px;
}
.kanban-scroll::-webkit-scrollbar-thumb:hover,
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: var(--text);
}
</style>

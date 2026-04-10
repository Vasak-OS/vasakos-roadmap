<script setup lang="ts">
import { computed } from 'vue';
import KanbanCard from '@/components/kanban/KanbanCard.vue';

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
      class="flex-shrink-0 w-80 bg-ui-bg/80 rounded-corner border border-ui-border max-h-full flex flex-col"
    >
      <div class="px-4 py-3 flex items-center justify-between border-b border-ui-border">
        <h3 class="font-medium text-tx-main flex items-center gap-2 m-0 text-[15px]">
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
        <KanbanCard 
          v-for="item in col.items" 
          :key="item.id"
          :item="item"
        />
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

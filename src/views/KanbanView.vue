<script setup lang="ts">
import { computed } from 'vue';
import KanbanCard from '@/components/kanban/KanbanCard.vue';
import KanbanColumn from '@/components/kanban/KanbanColumn.vue';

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

const activeColumns = computed(() => {
  return columns.value.filter(c => c.name !== 'No Status');
});

const backlogItems = computed(() => {
  const noStatusCol = columns.value.find(c => c.name === 'No Status');
  return noStatusCol ? noStatusCol.items : [];
});

</script>

<template>
  <div v-if="project" class="flex flex-col h-full overflow-y-auto kanban-scroll">
    <!-- Top Kanban Boards -->
    <div class="flex gap-6 p-8 overflow-x-auto items-start custom-scrollbar flex-shrink-0" style="min-height: 500px;">
      <KanbanColumn 
        v-for="col in activeColumns" 
        :key="col.name"
        :name="col.name"
        :count="col.items.length"
      >
        <KanbanCard 
          v-for="item in col.items" 
          :key="item.id"
          :item="item"
        />
      </KanbanColumn>
    </div>

    <!-- Backlog -->
    <div v-if="backlogItems.length > 0" class="px-8 pb-2 mt-4 border-t border-ui-border pt-8">
      <h3 class="font-semibold text-tx-main mb-6 flex items-center gap-2">
        <svg class="w-5 h-5 text-tx-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        Backlog 
        <span class="counter !mb-0 !text-xs !py-0.5 !px-2 ml-2">{{ backlogItems.length }}</span>
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <KanbanCard 
          v-for="item in backlogItems" 
          :key="item.id"
          :item="item"
        />
      </div>
    </div>
  </div>
  <div v-else class="flex justify-center items-center h-64 text-tx-muted">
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

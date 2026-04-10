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

</script>

<template>
  <div v-if="project" class="flex gap-6 p-8 overflow-x-auto min-h-[500px] h-full items-start kanban-scroll">
    <KanbanColumn 
      v-for="col in columns" 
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

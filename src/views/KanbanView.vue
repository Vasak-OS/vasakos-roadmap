<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import KanbanCard from '@/components/kanban/KanbanCard.vue';
import KanbanColumn from '@/components/kanban/KanbanColumn.vue';

const props = defineProps<{
  project: any;
}>();

const PAGE_SIZE = 6;
const visibleByColumn = ref<Record<string, number>>({});
const backlogVisible = ref(PAGE_SIZE);

const getRepoName = (item: any) => item.repository?.nameWithOwner || item.repository?.name || item.url?.split('/').slice(3, 5).join('/') || 'Unknown';

const getLinkedCount = (item: any) => (item.relatedTickets?.length || 0) + (item.closingIssuesReferences?.length || 0);

const boardSummary = computed(() => {
  if (!props.project) return null;

  const repos = new Set<string>();
  let totalComments = 0;
  let totalLinked = 0;
  let totalReviews = 0;

  props.project.items.forEach((item: any) => {
    repos.add(getRepoName(item));
    totalComments += item.commentsCount || 0;
    totalLinked += getLinkedCount(item);
    totalReviews += item.reviewsCount || 0;
  });

  return {
    totalItems: props.project.items.length,
    totalRepos: repos.size,
    totalComments,
    totalLinked,
    totalReviews
  };
});

const getItemTimestamp = (item: any) => {
  const dateCandidate = item.updatedAt || item.createdAt || item.closedAt || item.mergedAt || item.publishedAt;
  const timestamp = dateCandidate ? Date.parse(dateCandidate) : Number.NaN;
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const sortItemsByRecent = (items: any[]) => {
  return [...items].sort((a: any, b: any) => {
    const dateDiff = getItemTimestamp(b) - getItemTimestamp(a);
    if (dateDiff !== 0) return dateDiff;
    return (b.number || 0) - (a.number || 0);
  });
};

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
    items: sortItemsByRecent(props.project.items.filter((i: any) => i.status === status))
  }));
});

const activeColumns = computed(() => {
  return columns.value.filter(c => c.name !== 'No Status');
});

const backlogItems = computed(() => {
  const noStatusCol = columns.value.find(c => c.name === 'No Status');
  return noStatusCol ? noStatusCol.items : [];
});

const getVisibleCount = (columnName: string) => {
  return visibleByColumn.value[columnName] ?? PAGE_SIZE;
};

const visibleItemsForColumn = (column: { name: string; items: any[] }) => {
  return column.items.slice(0, getVisibleCount(column.name));
};

const hasMoreInColumn = (column: { name: string; items: any[] }) => {
  return column.items.length > getVisibleCount(column.name);
};

const showMoreInColumn = (columnName: string) => {
  visibleByColumn.value[columnName] = getVisibleCount(columnName) + PAGE_SIZE;
};

const visibleBacklogItems = computed(() => {
  return backlogItems.value.slice(0, backlogVisible.value);
});

const hasMoreBacklog = computed(() => {
  return backlogItems.value.length > backlogVisible.value;
});

const showMoreBacklog = () => {
  backlogVisible.value += PAGE_SIZE;
};

watch(() => props.project?.id, () => {
  visibleByColumn.value = {};
  backlogVisible.value = PAGE_SIZE;
});

</script>

<template>
  <div v-if="project" class="flex flex-col h-full overflow-y-auto kanban-scroll">
    <div v-if="boardSummary" class="grid grid-cols-2 lg:grid-cols-5 gap-2 px-4 pt-3 pb-1">
      <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-3">
        <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Items</p>
        <p class="text-lg font-bold text-tx-main !mb-0">{{ boardSummary.totalItems }}</p>
      </div>
      <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-3">
        <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Repos</p>
        <p class="text-lg font-bold text-tx-main !mb-0">{{ boardSummary.totalRepos }}</p>
      </div>
      <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-3">
        <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Comments</p>
        <p class="text-lg font-bold text-tx-main !mb-0">{{ boardSummary.totalComments }}</p>
      </div>
      <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-3">
        <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Linked</p>
        <p class="text-lg font-bold text-tx-main !mb-0">{{ boardSummary.totalLinked }}</p>
      </div>
      <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-3 col-span-2 lg:col-span-1">
        <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Reviews</p>
        <p class="text-lg font-bold text-tx-main !mb-0">{{ boardSummary.totalReviews }}</p>
      </div>
    </div>

    <!-- Top Kanban Boards -->
    <div class="flex gap-6 px-4 overflow-x-auto items-start custom-scrollbar flex-shrink-0 mb-2"
      style="min-height: 500px;">
      <KanbanColumn 
        v-for="col in activeColumns" 
        :key="col.name"
        :name="col.name"
        :count="col.items.length"
      >
        <KanbanCard 
          v-for="item in visibleItemsForColumn(col)" 
          :key="item.id"
          :item="item"
        />

        <button
          v-if="hasMoreInColumn(col)"
          type="button"
          @click="showMoreInColumn(col.name)"
          class="col-span-full w-full px-3 py-2 text-sm font-medium rounded-md border border-ui-border bg-ui-bg/80 text-tx-main hover:text-secondary hover:border-secondary transition-colors"
        >
          Mostrar 6 más
        </button>
      </KanbanColumn>
    </div>

    <!-- Backlog -->
    <div v-if="backlogItems.length > 0" class="px-8 py-4 ml-2 bg-ui-bg/80 border border-ui-border rounded-corner">
      <h3 class="font-semibold text-tx-main mb-6 flex items-center gap-2">
        <font-awesome-icon icon="inbox" class="w-5 h-5 text-primary" />
        Backlog 
        <span class="counter !mb-0 !text-xs !py-0.5 !px-2 ml-2">{{ backlogItems.length }}</span>
      </h3>
      <div class="backlog-grid">
        <KanbanCard 
          v-for="item in visibleBacklogItems" 
          :key="item.id"
          :item="item"
        />

        <button
          v-if="hasMoreBacklog"
          type="button"
          @click="showMoreBacklog"
          class="col-span-full w-full px-3 py-2 text-sm font-medium rounded-md border border-ui-border bg-ui-bg/80 text-tx-main hover:text-secondary hover:border-secondary transition-colors"
        >
          Mostrar 6 más
        </button>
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

.backlog-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
}
</style>

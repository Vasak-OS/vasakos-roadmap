<script setup lang="ts">
import { computed, ref } from 'vue';
import KanbanCard from '@/components/kanban/KanbanCard.vue';

const props = defineProps<{
  project: any;
}>();

const search = ref('');

const normalize = (value: string) => value.toLowerCase().trim();

const goodFirstIssues = computed(() => {
  if (!props.project?.items) return [];

  return props.project.items.filter((item: any) => {
    const isDone = (item.status || '').toLowerCase() === 'done';
    const githubState = (item.githubState || '').toUpperCase();
    const isClosedOrMerged = githubState === 'CLOSED' || githubState === 'MERGED';
    if (isDone || isClosedOrMerged) return false;

    const labels = item.labels || [];
    return labels.some((label: any) => {
      const labelName = normalize(label.name || '');
      return labelName === 'good first issue' || labelName === 'good fist issue';
    });
  });
});

const filteredIssues = computed(() => {
  const query = normalize(search.value);
  if (!query) return goodFirstIssues.value;

  return goodFirstIssues.value.filter((item: any) => {
    const title = normalize(item.title || '');
    const number = String(item.number || '');
    const repo = normalize(item.url || '');
    const labels = (item.labels || []).map((label: any) => normalize(label.name || '')).join(' ');

    return title.includes(query) || number.includes(query) || repo.includes(query) || labels.includes(query);
  });
});
</script>

<template>
  <div class="px-4 py-4 h-full overflow-y-auto custom-scrollbar">
    <div v-if="project" class="flex flex-col gap-4">
      <div class="flex items-center justify-between gap-3 flex-wrap">
        <h2 class="text-xl font-bold text-tx-main !m-0 flex items-center gap-2">
          <font-awesome-icon icon="list" class="text-primary" />
          Good First Issues
          <span class="counter !mb-0 !text-xs !py-0.5 !px-2">{{ filteredIssues.length }}</span>
        </h2>

        <input
          v-model="search"
          type="text"
          placeholder="Filtrar por título, #, repo o label..."
          class="w-full md:w-96 px-3 py-2 rounded-md border border-ui-border bg-ui-bg/80 text-tx-main placeholder:text-tx-muted focus:outline-none focus:border-secondary"
        />
      </div>

      <TransitionGroup
        v-if="filteredIssues.length > 0"
        tag="div"
        class="issues-grid"
        name="issues"
      >
        <KanbanCard
          v-for="item in filteredIssues"
          :key="item.id"
          :item="item"
        />
      </TransitionGroup>

      <div v-else class="text-center text-tx-muted py-12">
        No se encontraron issues con "good first issue" fuera de Done para este filtro.
      </div>
    </div>

    <div v-else class="flex justify-center items-center h-64 text-tx-muted">
      No project selected or data available.
    </div>
  </div>
</template>

<style scoped>
.issues-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  align-content: start;
}

.issues-enter-active,
.issues-leave-active {
  transition: opacity 0.24s ease, transform 0.24s ease;
}

.issues-enter-from,
.issues-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}

.issues-move {
  transition: transform 0.24s ease;
}

.issues-leave-active {
  position: absolute;
}
</style>

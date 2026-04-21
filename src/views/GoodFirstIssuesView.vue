<script setup lang="ts">
import { computed, ref } from 'vue';
import KanbanCard from '@/components/kanban/KanbanCard.vue';

const props = defineProps<{
  project: any;
}>();

const search = ref('');

const normalize = (value: string) => value.toLowerCase().trim();

const getRepoName = (item: any) => item.repository?.nameWithOwner || item.repository?.name || item.url?.split('/').slice(3, 5).join('/') || 'Unknown';

const getLinkedCount = (item: any) => (item.relatedTickets?.length || 0) + (item.closingIssuesReferences?.length || 0);

const summaryStats = computed(() => {
  if (!props.project?.items) return null;

  const repos = new Set<string>();
  let totalComments = 0;
  let totalLinked = 0;

  goodFirstIssues.value.forEach((item: any) => {
    repos.add(getRepoName(item));
    totalComments += item.commentsCount || 0;
    totalLinked += getLinkedCount(item);
  });

  return {
    totalIssues: goodFirstIssues.value.length,
    repos: repos.size,
    totalComments,
    totalLinked
  };
});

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
  const baseItems = [...goodFirstIssues.value].sort((a: any, b: any) => {
    const commentsDiff = (b.commentsCount || 0) - (a.commentsCount || 0);
    if (commentsDiff !== 0) return commentsDiff;
    return normalize(a.title || '').localeCompare(normalize(b.title || ''));
  });

  if (!query) return baseItems;

  return baseItems.filter((item: any) => {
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
      <div v-if="summaryStats" class="grid grid-cols-2 md:grid-cols-4 gap-2">
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Issues</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ summaryStats.totalIssues }}</p>
        </div>
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Repos</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ summaryStats.repos }}</p>
        </div>
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Comments</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ summaryStats.totalComments }}</p>
        </div>
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Linked</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ summaryStats.totalLinked }}</p>
        </div>
      </div>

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

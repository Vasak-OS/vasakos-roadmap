<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  project: any;
  rangeStartTs?: number;
  rangeEndTs?: number;
}>();

const DAY_MS = 24 * 60 * 60 * 1000;
const nowTs = Date.now();

const parseDate = (value: string | null | undefined) => {
  if (!value) return null;
  const ts = Date.parse(value);
  return Number.isNaN(ts) ? null : ts;
};

const isDoneItem = (item: any) => {
  const status = String(item.status || '').toLowerCase();
  const state = String(item.githubState || '').toUpperCase();
  return status === 'done' || state === 'CLOSED' || state === 'MERGED';
};

const roadmapItems = computed(() => {
  if (!props.project?.items) return [];

  const rangeStartTs = typeof props.rangeStartTs === 'number' ? props.rangeStartTs : Number.NEGATIVE_INFINITY;
  const rangeEndTs = typeof props.rangeEndTs === 'number' ? props.rangeEndTs : Number.POSITIVE_INFINITY;

  return props.project.items
    .map((item: any) => {
      const startTs =
        parseDate(item.createdAt) ??
        parseDate(item.publishedAt) ??
        parseDate(item.updatedAt) ??
        parseDate(item.closedAt) ??
        parseDate(item.mergedAt);

      if (startTs === null) return null;

      if (startTs < rangeStartTs || startTs > rangeEndTs) return null;

      const rawEndTs =
        parseDate(item.closedAt) ??
        parseDate(item.mergedAt) ??
        parseDate(item.updatedAt) ??
        (isDoneItem(item) ? startTs : nowTs);

      const endTs = Math.max(rawEndTs ?? startTs, startTs);

      return {
        id: item.id,
        title: item.title,
        url: item.url,
        status: item.status || 'No Status',
        githubState: item.githubState || 'OPEN',
        isDependency: (item.labels || []).some((label: any) => String(label.name || '').toLowerCase() === 'dependencies'),
        commentsCount: item.commentsCount || 0,
        relatedTicketsCount: item.relatedTickets?.length || 0,
        closingIssuesCount: item.closingIssuesReferences?.length || 0,
        startTs,
        endTs,
        durationDays: Math.max(1, Math.ceil((endTs - startTs) / DAY_MS))
      };
    })
    .filter(Boolean)
    .sort((a: any, b: any) => a.startTs - b.startTs);
});

const minTs = computed(() => {
  if (roadmapItems.value.length === 0) return nowTs;
  return Math.min(...roadmapItems.value.map((item: any) => item.startTs));
});

const maxTs = computed(() => {
  if (roadmapItems.value.length === 0) return nowTs;
  return Math.max(...roadmapItems.value.map((item: any) => item.endTs));
});

const spanTs = computed(() => {
  return Math.max(maxTs.value - minTs.value, DAY_MS);
});

const dateLabel = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric'
});

const doneCount = computed(() => {
  return roadmapItems.value.filter((item: any) => {
    const state = String(item.githubState || '').toUpperCase();
    const status = String(item.status || '').toLowerCase();
    return state === 'CLOSED' || state === 'MERGED' || status === 'done';
  }).length;
});

const timelineTickPositions = [0, 20, 40, 60, 80, 100];

const timelineTicks = computed(() => {
  return timelineTickPositions.map((left, index) => {
    const ratio = left / 100;
    const ts = minTs.value + spanTs.value * ratio;
    return {
      key: index,
      left,
      label: new Intl.DateTimeFormat('es-AR', { month: 'short', year: 'numeric' }).format(ts)
    };
  });
});

const barStyle = (item: any) => {
  const left = ((item.startTs - minTs.value) / spanTs.value) * 100;
  const width = Math.max(((item.endTs - item.startTs) / spanTs.value) * 100, 1.5);
  return {
    left: `${Math.max(0, left)}%`,
    width: `${Math.min(100 - Math.max(0, left), width)}%`
  };
};
</script>

<template>
  <div class="h-full overflow-y-auto px-2 py-2">
    <div v-if="project" class="space-y-2">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 class="text-base font-bold text-tx-main !m-0 flex items-center gap-2">
            <font-awesome-icon icon="gauge-high" class="text-primary" />
            Execution Roadmap
          </h2>
        </div>

        <div class="flex flex-wrap items-center gap-1 text-[10px]">
          <span class="px-1.5 py-0.5 rounded-md border border-ui-border bg-ui-bg/80 text-tx-main">
            Total: {{ roadmapItems.length }}
          </span>
          <span class="px-1.5 py-0.5 rounded-md border border-ui-border bg-ui-bg/80 text-tx-main">
            Done: {{ doneCount }}
          </span>
        </div>
      </div>

      <div v-if="roadmapItems.length > 0" class="overflow-x-auto rounded-corner border border-ui-border bg-ui-bg/70">
        <div class="min-w-[820px]">
          <div class="grid grid-cols-[minmax(12rem,16rem)_1fr] gap-2 border-b border-ui-border px-2 py-1.5">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-tx-muted">Task</div>
            <div class="relative h-4">
              <div
                v-for="tick in timelineTicks"
                :key="tick.key"
                class="absolute -translate-x-1/2 text-[9px] text-tx-muted"
                :style="{ left: `${tick.left}%` }"
              >
                {{ tick.label }}
              </div>
            </div>
          </div>

          <div
            v-for="item in roadmapItems"
            :key="item.id"
            class="grid grid-cols-[minmax(12rem,16rem)_1fr] gap-2 px-2 py-1 border-b border-ui-border last:border-b-0"
          >
            <div class="min-w-0 flex items-center gap-1.5">
              <span
                class="h-1.5 w-1.5 rounded-full shrink-0"
                :class="item.isDependency ? 'bg-blue-400' : isDoneItem(item) ? 'bg-status-success' : 'bg-secondary'"
              ></span>
              <a
                :href="item.url"
                target="_blank"
                rel="noreferrer"
                class="truncate text-[12px] font-medium text-tx-main hover:text-secondary"
                :title="`${item.title} • ${item.status} • ${item.durationDays} días • ${dateLabel.format(item.startTs)}`"
              >
                {{ item.title }}
              </a>
              <span class="ml-auto flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-tx-muted">
                <span v-if="item.commentsCount" class="rounded-full border border-ui-border bg-ui-surface/60 px-1.5 py-0.5">{{ item.commentsCount }} c</span>
                <span v-if="item.relatedTicketsCount || item.closingIssuesCount" class="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-cyan-300">
                  {{ item.relatedTicketsCount + item.closingIssuesCount }} links
                </span>
              </span>
            </div>

            <div class="relative h-5 rounded-full border border-ui-border bg-ui-surface/50 overflow-hidden">
              <div
                v-for="tick in timelineTicks"
                :key="`${item.id}-${tick.key}`"
                class="absolute top-0 h-full w-px bg-ui-border/80"
                :style="{ left: `${tick.left}%` }"
              ></div>

              <div
                class="absolute top-1/2 -translate-y-1/2 h-3 rounded-full bg-gradient-to-r from-secondary to-primary shadow-sm"
                :style="barStyle(item)"
                :title="`${item.title} (${item.durationDays} días)`"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center text-tx-muted py-12 border border-ui-border rounded-corner bg-ui-bg/70">
        No hay items con fechas válidas para construir el roadmap.
      </div>
    </div>

    <div v-else class="flex justify-center items-center h-64 text-tx-muted">
      No project selected or data available.
    </div>
  </div>
</template>
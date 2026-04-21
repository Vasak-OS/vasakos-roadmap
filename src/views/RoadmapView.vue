<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  project: any;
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

  return props.project.items
    .map((item: any) => {
      const startTs =
        parseDate(item.createdAt) ??
        parseDate(item.publishedAt) ??
        parseDate(item.updatedAt) ??
        parseDate(item.closedAt) ??
        parseDate(item.mergedAt);

      if (startTs === null) return null;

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

const rangeLabel = computed(() => {
  if (roadmapItems.value.length === 0) return 'Sin rango temporal';
  return `${dateLabel.format(minTs.value)} - ${dateLabel.format(maxTs.value)}`;
});

const doneCount = computed(() => {
  return roadmapItems.value.filter((item: any) => {
    const state = String(item.githubState || '').toUpperCase();
    const status = String(item.status || '').toLowerCase();
    return state === 'CLOSED' || state === 'MERGED' || status === 'done';
  }).length;
});

const timelineTicks = computed(() => {
  const count = 6;
  return Array.from({ length: count }, (_, index) => {
    const ratio = count === 1 ? 0 : index / (count - 1);
    const ts = minTs.value + spanTs.value * ratio;
    return {
      key: index,
      left: ratio * 100,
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
  <div class="h-full overflow-y-auto px-4 py-4">
    <div v-if="project" class="space-y-4">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 class="text-xl font-bold text-tx-main !m-0 flex items-center gap-2">
            <font-awesome-icon icon="gauge-high" class="text-primary" />
            Execution Roadmap
          </h2>
          <p class="text-sm text-tx-muted !mb-0 mt-1">{{ rangeLabel }}</p>
        </div>

        <div class="flex items-center gap-2 text-xs">
          <span class="px-2 py-1 rounded-md border border-ui-border bg-ui-bg/80 text-tx-main">
            Total: {{ roadmapItems.length }}
          </span>
          <span class="px-2 py-1 rounded-md border border-ui-border bg-ui-bg/80 text-tx-main">
            Done: {{ doneCount }}
          </span>
        </div>
      </div>

      <div v-if="roadmapItems.length > 0" class="overflow-x-auto rounded-corner border border-ui-border bg-ui-bg/70">
        <div class="min-w-[980px]">
          <div class="grid grid-cols-[minmax(18rem,24rem)_1fr] gap-4 border-b border-ui-border px-4 py-3">
            <div class="text-xs font-semibold uppercase tracking-wider text-tx-muted">Task</div>
            <div class="relative h-8">
              <div
                v-for="tick in timelineTicks"
                :key="tick.key"
                class="absolute -translate-x-1/2 text-[11px] text-tx-muted"
                :style="{ left: `${tick.left}%` }"
              >
                {{ tick.label }}
              </div>
            </div>
          </div>

          <div
            v-for="item in roadmapItems"
            :key="item.id"
            class="grid grid-cols-[minmax(18rem,24rem)_1fr] gap-4 px-4 py-3 border-b border-ui-border last:border-b-0"
          >
            <div class="min-w-0 space-y-1">
              <a :href="item.url" target="_blank" rel="noreferrer" class="block truncate text-sm font-medium text-tx-main hover:text-secondary">
                {{ item.title }}
              </a>
              <div class="flex items-center gap-2 text-xs text-tx-muted">
                <span class="px-2 py-0.5 rounded-md border border-ui-border bg-ui-surface/60">{{ item.status }}</span>
                <span>{{ item.durationDays }}d</span>
                <span>{{ dateLabel.format(item.startTs) }}</span>
              </div>
            </div>

            <div class="relative h-9 rounded-md border border-ui-border bg-ui-surface/50">
              <div
                v-for="tick in timelineTicks"
                :key="`${item.id}-${tick.key}`"
                class="absolute top-0 h-full w-px bg-ui-border/80"
                :style="{ left: `${tick.left}%` }"
              ></div>

              <div
                class="absolute top-1/2 -translate-y-1/2 h-5 rounded-md bg-gradient-to-r from-secondary to-primary shadow-sm"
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
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import githubData from '@/data.json';

import AppSidebar from '@/components/layout/AppSidebar.vue';
import DateRangeSelector from '@/components/layout/DateRangeSelector.vue';

type DateRangeMode = 'last-30' | 'last-90' | 'custom';

const projects = ref(githubData.projects || []);
const activeProjectId = ref<string | null>(projects.value.length > 0 ? projects.value[0].id : null);
const router = useRouter();
const route = useRoute();
const currentTs = Date.now();

const dateRangeMode = ref<DateRangeMode>('last-90');
const customRangeStart = ref('');
const customRangeEnd = ref('');

const toInputDate = (timestamp: number) => {
  return new Date(timestamp).toISOString().slice(0, 10);
};

const parseInputDate = (value: string) => {
  if (!value) return null;
  const timestamp = new Date(`${value}T00:00:00`).getTime();
  return Number.isNaN(timestamp) ? null : timestamp;
};

const parseDate = (value: string | null | undefined) => {
  if (!value) return null;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? null : timestamp;
};

const getItemStartTs = (item: any) => {
  return (
    parseDate(item.createdAt) ??
    parseDate(item.publishedAt) ??
    parseDate(item.updatedAt) ??
    parseDate(item.lastActivityAt) ??
    parseDate(item.closedAt) ??
    parseDate(item.mergedAt)
  );
};

const getItemEndTs = (item: any, itemStartTs: number) => {
  return (
    parseDate(item.closedAt) ??
    parseDate(item.mergedAt) ??
    parseDate(item.lastActivityAt) ??
    parseDate(item.updatedAt) ??
    itemStartTs
  );
};

const rangeBounds = computed(() => {
  const fallbackDays = dateRangeMode.value === 'last-30' ? 30 : 90;
  if (dateRangeMode.value === 'custom') {
    const customStartTs = parseInputDate(customRangeStart.value);
    const customEndTs = parseInputDate(customRangeEnd.value);
    const startTs = customStartTs ?? currentTs - (30 * 24 * 60 * 60 * 1000);
    const endTs = customEndTs ?? currentTs;
    return startTs <= endTs ? { startTs, endTs } : { startTs: endTs, endTs: startTs };
  }

  return {
    startTs: currentTs - (fallbackDays * 24 * 60 * 60 * 1000),
    endTs: currentTs
  };
});

const filteredProjects = computed(() => {
  const { startTs, endTs } = rangeBounds.value;

  return projects.value.map((project: any) => {
    const items = (project.items || []).filter((item: any) => {
      const itemStartTs = getItemStartTs(item);
      if (itemStartTs === null) return false;

      const itemEndTs = getItemEndTs(item, itemStartTs);
      return itemStartTs <= endTs && itemEndTs >= startTs;
    });

    return {
      ...project,
      items
    };
  });
});

const activeProjectData = computed(() => {
  return filteredProjects.value.find((p: any) => p.id === activeProjectId.value) || null;
});

const activeTab = computed(() => String(route.name ?? 'kanban'));

const theme = ref<'light' | 'dark'>('light');

const applyTheme = (nextTheme: 'light' | 'dark') => {
  theme.value = nextTheme;
  document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  localStorage.setItem('theme', nextTheme);
};

const toggleTheme = () => {
  applyTheme(theme.value === 'dark' ? 'light' : 'dark');
};

onMounted(() => {
  const savedTheme = localStorage.getItem('theme');
  const savedRangeMode = localStorage.getItem('dateRangeMode') as DateRangeMode | null;
  const savedCustomStart = localStorage.getItem('dateRangeCustomStart');
  const savedCustomEnd = localStorage.getItem('dateRangeCustomEnd');
  const preferredDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : preferredDark ? 'dark' : 'light');

  if (savedRangeMode === 'last-30' || savedRangeMode === 'last-90' || savedRangeMode === 'custom') {
    dateRangeMode.value = savedRangeMode;
  }

  customRangeStart.value = savedCustomStart || toInputDate(currentTs - (30 * 24 * 60 * 60 * 1000));
  customRangeEnd.value = savedCustomEnd || toInputDate(currentTs);
});

watch([dateRangeMode, customRangeStart, customRangeEnd], () => {
  localStorage.setItem('dateRangeMode', dateRangeMode.value);
  localStorage.setItem('dateRangeCustomStart', customRangeStart.value);
  localStorage.setItem('dateRangeCustomEnd', customRangeEnd.value);
});

const handleProjectSelect = (id: string) => {
  activeProjectId.value = id;
};

const handleTabChange = (tabId: string) => {
  if (route.name !== tabId) {
    router.push({ name: tabId });
  }
};

const handleDateRangeModeChange = (mode: DateRangeMode) => {
  dateRangeMode.value = mode;

  if (mode === 'custom') {
    if (!customRangeStart.value) {
      customRangeStart.value = toInputDate(currentTs - (30 * 24 * 60 * 60 * 1000));
    }

    if (!customRangeEnd.value) {
      customRangeEnd.value = toInputDate(currentTs);
    }
  }
};
</script>

<template>
  <div class="min-h-screen overflow-hidden font-sans antialiased md:h-screen md:flex md:flex-col">
    <div class="pointer-events-none fixed right-2 top-2 z-30 flex w-auto max-w-[calc(100vw-1rem)] justify-end">
      <div class="pointer-events-auto inline-flex">
        <DateRangeSelector
          :mode="dateRangeMode"
          :customStart="customRangeStart"
          :customEnd="customRangeEnd"
          @update:mode="handleDateRangeModeChange"
          @update:customStart="customRangeStart = $event"
          @update:customEnd="customRangeEnd = $event"
        />
      </div>
    </div>

    <div class="flex min-h-0 flex-1 flex-col gap-3 p-2 pt-16 overflow-hidden md:flex-row md:gap-0 md:p-0 md:pt-0">
      <AppSidebar
        :projects="filteredProjects"
        :activeProjectId="activeProjectId"
        :activeTab="activeTab"
        :theme="theme"
        @select-project="handleProjectSelect"
        @change-tab="handleTabChange"
        @toggle-theme="toggleTheme"
      />

      <main class="min-h-0 flex-1 overflow-hidden md:h-full md:overflow-y-auto md:overflow-x-hidden p-2 pl-0">
        <router-view v-slot="{ Component }">
          <Transition
            mode="out-in"
            enter-active-class="transition-all duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-2"
            leave-active-class="transition-all duration-200 ease-in"
            leave-to-class="opacity-0 translate-y-2"
          >
            <KeepAlive>
              <component
                :is="Component"
                :key="route.fullPath"
                :project="activeProjectData"
                v-bind="route.name === 'roadmap' ? { rangeStartTs: rangeBounds.startTs, rangeEndTs: rangeBounds.endTs } : {}"
              />
            </KeepAlive>
          </Transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style>
#app {
  width: 100% !important;
  max-width: 100% !important;
  border: none !important;
  display: block !important;
}
</style>

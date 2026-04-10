<script setup lang="ts">
defineProps<{
  activeTab: string;
}>();

defineEmits(['change']);

const tabs = [
  { id: 'kanban', label: 'Kanban Board', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { id: 'metrics', label: 'Project Metrics', icon: 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z' },
  { id: 'collaborators', label: 'Collaborator Stats', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' }
];
</script>

<template>
  <div class="px-4 py-6">
    <div class="flex items-center gap-2 mb-4">
      <img src="https://os.vasak.net.ar/img/logo.svg" alt="Vasak OS" class="w-16 h-16" />
      <div>
        <h1 class="text-lg font-semibold !m-0 !tracking-normal">Vasak OS</h1>
        <p class="text-xs text-tx-muted">Roadmap & Progress Tracker</p>
      </div>
    </div>
    <nav class="flex flex-col space-y-1" aria-label="Tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="$emit('change', tab.id)"
        :class="[
          activeTab === tab.id
            ? 'bg-ui-bg/80 text-primary border border-secondary shadow-sm'
            : 'text-tx-main hover:bg-ui-surface hover:text-secondary border border-transparent hover:border-secondary',
          'group flex items-center px-3 py-2 text-sm font-medium rounded-md w-full transition-all duration-300'
        ]"
      >
        <svg
          :class="[
            activeTab === tab.id ? 'text-[var(--accent)]' : 'text-tx-main group-hover:text-[var(--text-h)]',
            'flex-shrink-0 -ml-1 mr-3 h-5 w-5 transition-colors'
          ]"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
        >
          <path stroke-linecap="round" stroke-linejoin="round" :d="tab.icon" />
        </svg>
        <span>{{ tab.label }}</span>
      </button>
    </nav>
  </div>
</template>

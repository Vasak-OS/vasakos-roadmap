<script setup lang="ts">
defineProps<{
  activeTab: string;
}>();

defineEmits(['change']);

const tabs = [
  { id: 'kanban', label: 'Kanban Board', icon: 'table-columns' },
  { id: 'metrics', label: 'Project Metrics', icon: 'chart-pie' },
  { id: 'collaborators', label: 'Collaborator Stats', icon: 'users' },
  { id: 'good-first-issues', label: 'Good First Issues', icon: 'list' }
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
        <font-awesome-icon
          :icon="['fas', tab.icon]"
          :class="[
            activeTab === tab.id ? 'text-primary' : 'text-tx-main group-hover:text-tx-h',
            'flex-shrink-0 -ml-1 mr-3 h-5 w-5 transition-colors'
          ]"
        />
        <span>{{ tab.label }}</span>
      </button>
    </nav>
  </div>
</template>

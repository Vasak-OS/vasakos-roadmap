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
  <div class="border-b border-[var(--border)] px-8 mt-4">
    <nav class="-mb-px flex space-x-8" aria-label="Tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="$emit('change', tab.id)"
        :class="[
          activeTab === tab.id
            ? 'border-[var(--accent)] text-[var(--accent)]'
            : 'border-transparent text-[var(--text)] hover:text-[var(--text-h)] hover:border-[var(--border)]',
          'group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors'
        ]"
      >
        <svg
          :class="[
            activeTab === tab.id ? 'text-[var(--accent)]' : 'text-[var(--text)] group-hover:text-[var(--text-h)]',
            '-ml-0.5 mr-2 h-5 w-5'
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

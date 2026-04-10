<script setup lang="ts">
defineProps<{
  projects: any[];
  activeProjectId: string | null;
}>();

defineEmits(['select']);
</script>

<template>
  <div class="px-4 py-6 border-b border-ui-border">
    <h3 class="px-3 text-xs font-semibold text-tx-main uppercase tracking-wider mb-3">Projects</h3>
    <div class="flex flex-col space-y-1">
      <button 
        v-for="project in projects" 
        :key="project.id"
        class="w-full text-left px-3 py-2 text-sm rounded-corner transition-all duration-300 font-medium"
        :class="[
          activeProjectId === project.id 
            ? 'bg-primary text-tx-on-primary shadow-sm border border-secondary' 
            : 'bg-transparent text-tx-main hover:bg-ui-surface hover:text-tx-h border border-transparent'
        ]"
        @click="$emit('select', project.id)"
      >
        <span class="truncate block w-full">{{ project.title }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  height: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: var(--text);
}
</style>

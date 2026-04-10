<script setup lang="ts">
defineProps<{
  projects: any[];
  activeProjectId: string | null;
}>();

defineEmits(['select']);
</script>

<template>
  <div class="py-4 px-8 border-b border-[var(--border)] bg-[var(--social-bg)]/30 backdrop-blur-sm sticky top-0 z-20">
    <div class="flex items-center justify-between">
      <h2 class="!text-lg !font-medium !m-0">Boards</h2>
      <div class="flex gap-2.5 overflow-x-auto pb-1 custom-scrollbar">
        <button 
          v-for="project in projects" 
          :key="project.id"
          class="px-4 py-2 text-sm rounded-lg whitespace-nowrap transition-all duration-300 font-medium border"
          :class="[
            activeProjectId === project.id 
              ? 'bg-[var(--accent-bg)] text-[var(--accent)] border-[var(--accent-border)] hover:bg-[var(--accent)]/20' 
              : 'bg-transparent text-[var(--text)] border-[var(--border)] hover:border-[var(--text-h)] hover:text-[var(--text-h)]'
          ]"
          @click="$emit('select', project.id)"
        >
          {{ project.title }}
        </button>
      </div>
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

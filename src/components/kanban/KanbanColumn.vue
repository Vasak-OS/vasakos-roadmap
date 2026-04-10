<script setup lang="ts">
defineProps<{
  name: string;
  count: number;
}>();
</script>

<template>
  <div class="basis-80 min-w-80 flex-1 bg-ui-bg/80 rounded-corner border border-ui-border max-h-full flex flex-col">
    <div class="px-4 py-3 flex items-center justify-between border-b border-ui-border">
      <h3 class="font-medium text-tx-main flex items-center gap-2 m-0 text-[15px]">
        <font-awesome-icon 
          :icon="
            name === 'Todo' ? ['fas', 'list'] :
            name === 'In Progress' ? ['fas', 'spinner'] :
            (name === 'Done' || name === 'Closed') ? ['fas', 'check-circle'] :
            ['fas', 'question-circle']
          "
          :class="{
            'text-purple-500': name === 'Todo',
            'text-blue-500': name === 'In Progress',
            'text-green-500': name === 'Done' || name === 'Closed',
            'text-gray-500': !['Todo', 'In Progress', 'Done', 'Closed'].includes(name)
          }"
        />
        {{ name }}
      </h3>
      <span class="counter !mb-0 !text-xs !py-0.5 !px-2">{{ count }}</span>
    </div>
    
    <div class="p-3 overflow-y-auto flex-1 custom-scrollbar cards-grid">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.cards-grid {
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  align-content: start;
}
</style>

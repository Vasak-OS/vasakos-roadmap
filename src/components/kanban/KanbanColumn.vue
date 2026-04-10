<script setup lang="ts">
defineProps<{
  name: string;
  count: number;
}>();
</script>

<template>
  <div class="flex-shrink-0 w-80 bg-ui-bg/80 rounded-corner border border-ui-border max-h-full flex flex-col">
    <div class="px-4 py-3 flex items-center justify-between border-b border-ui-border">
      <h3 class="font-medium text-tx-main flex items-center gap-2 m-0 text-[15px]">
        <span 
          class="w-3 h-3 rounded-full block border"
          :class="{
            'bg-purple-500 border-purple-600': name === 'Todo',
            'bg-blue-500 border-blue-600': name === 'In Progress',
            'bg-green-500 border-green-600': name === 'Done' || name === 'Closed',
            'bg-gray-500 border-gray-600': !['Todo', 'In Progress', 'Done', 'Closed'].includes(name)
          }"
        ></span>
        {{ name }}
      </h3>
      <span class="counter !mb-0 !text-xs !py-0.5 !px-2">{{ count }}</span>
    </div>
    
    <div class="p-3 overflow-y-auto flex-1 custom-scrollbar space-y-3">
      <slot />
    </div>
  </div>
</template>

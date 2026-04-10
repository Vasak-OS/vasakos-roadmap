<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  projectsData: any[]
}>();

const globalStats = computed(() => {
  let totalTasks = 0;
  let totalDone = 0;

  props.projectsData.forEach(p => {
    p.items.forEach((item: any) => {
      totalTasks++;
      if (item.status.toLowerCase() === 'done' || item.githubState === 'MERGED' || item.githubState === 'CLOSED') {
        totalDone++;
      }
    });
  });

  const progress = totalTasks === 0 ? 0 : Math.round((totalDone / totalTasks) * 100);
  return { totalTasks, totalDone, progress };
});
</script>

<template>
  <header class="flex flex-col md:flex-row justify-between items-center py-6 px-8 border-b border-[var(--border)] bg-[var(--bg)] text-[var(--text-h)]">
    <div class="flex items-center gap-4">
      <img src="/favicon.svg" alt="Vasak OS" class="w-12 h-12" onerror="this.src='https://github.com/vasakos.png'" />
      <div>
        <h1 class="text-2xl font-semibold !m-0 !tracking-normal">Vasak OS</h1>
        <p class="text-sm opacity-70">Project Roadmap & Progress Tracker</p>
      </div>
    </div>
    
    <div class="flex items-center gap-6 mt-4 md:mt-0 bg-[var(--social-bg)] py-3 px-6 rounded-xl border border-[var(--border)] shadow-[var(--shadow)]">
      <div class="flex flex-col items-center">
        <span class="text-xs uppercase tracking-wider opacity-70 mb-1">Global Progress</span>
        <div class="flex items-center gap-2">
          <div class="w-24 bg-[var(--border)] h-2.5 rounded-full overflow-hidden">
            <div class="h-full bg-[var(--accent)] transition-all duration-500 ease-out" :style="{ width: `${globalStats.progress}%` }"></div>
          </div>
          <span class="font-mono text-sm font-bold">{{ globalStats.progress }}%</span>
        </div>
      </div>
      
      <div class="w-px h-8 bg-[var(--border)]"></div>
      
      <div class="flex flex-col items-center">
        <span class="text-xs uppercase tracking-wider opacity-70 mb-1">Tasks Done</span>
        <span class="font-mono text-sm font-bold">{{ globalStats.totalDone }} / {{ globalStats.totalTasks }}</span>
      </div>
    </div>
  </header>
</template>

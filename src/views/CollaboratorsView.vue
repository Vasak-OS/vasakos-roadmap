<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  project: any;
}>();

const collaboratorStats = computed(() => {
  if (!props.project) return [];
  
  const stats = new Map<string, {
    login: string;
    avatarUrl: string;
    totalTasks: number;
    doneTasks: number;
    inProgressTasks: number;
  }>();

  props.project.items.forEach((item: any) => {
    item.assignees.forEach((assignee: any) => {
      if (!stats.has(assignee.login)) {
        stats.set(assignee.login, {
          login: assignee.login,
          avatarUrl: assignee.avatarUrl,
          totalTasks: 0,
          doneTasks: 0,
          inProgressTasks: 0
        });
      }
      
      const userStat = stats.get(assignee.login)!;
      userStat.totalTasks++;
      if (item.status.toLowerCase() === 'done' || item.githubState === 'MERGED' || item.githubState === 'CLOSED') {
        userStat.doneTasks++;
      } else if (item.status.toLowerCase() === 'in progress') {
        userStat.inProgressTasks++;
      }
    });
  });

  return Array.from(stats.values()).sort((a, b) => b.totalTasks - a.totalTasks);
});
</script>

<template>
  <div class="p-8">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div 
        v-for="user in collaboratorStats" 
        :key="user.login"
        class="bg-[var(--social-bg)] border border-[var(--border)] rounded-xl p-6 flex items-start gap-4 hover:border-[var(--accent-border)] transition-colors"
      >
        <img :src="user.avatarUrl" class="w-16 h-16 rounded-full border-2 border-[var(--bg)] shadow-sm" />
        <div class="flex-1">
          <h3 class="text-lg font-medium text-[var(--text-h)] !m-0">@{{ user.login }}</h3>
          <div class="mt-3 space-y-1.5 text-sm">
            <div class="flex justify-between items-center text-[var(--text)]">
              <span>Total Tasks</span>
              <span class="font-mono text-[var(--text-h)] font-medium">{{ user.totalTasks }}</span>
            </div>
            <div class="flex justify-between items-center text-[var(--text)]">
              <span>Done</span>
              <span class="font-mono text-green-500 font-medium">{{ user.doneTasks }}</span>
            </div>
            <div class="flex justify-between items-center text-[var(--text)]">
              <span>In Progress</span>
              <span class="font-mono text-blue-500 font-medium">{{ user.inProgressTasks }}</span>
            </div>
          </div>
          
          <div class="mt-4 w-full bg-[var(--border)] h-1.5 rounded-full overflow-hidden">
            <div 
               class="h-full bg-green-500 transition-all duration-500" 
               :style="{ width: `${(user.doneTasks / user.totalTasks) * 100}%` }"
            ></div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-if="collaboratorStats.length === 0" class="text-center text-[var(--text)] py-12">
      No assignees found in this project.
    </div>
  </div>
</template>

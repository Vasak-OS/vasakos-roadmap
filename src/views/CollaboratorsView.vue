<script setup lang="ts">
import { computed } from 'vue';
import CollaboratorCard from '@/components/collaborators/CollaboratorCard.vue';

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
  <div class="px-4">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <CollaboratorCard 
        v-for="user in collaboratorStats" 
        :key="user.login"
        :user="user"
      />
    </div>
    
    <div v-if="collaboratorStats.length === 0" class="text-center text-tx-muted py-12">
      No assignees found in this project.
    </div>
  </div>
</template>

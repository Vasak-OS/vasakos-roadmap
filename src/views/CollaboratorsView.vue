<script setup lang="ts">
import { computed } from 'vue';
import CollaboratorCard from '@/components/collaborators/CollaboratorCard.vue';

const props = defineProps<{
  project: any;
}>();

const isDoneItem = (item: any) => {
  const status = String(item.status || '').toLowerCase();
  const state = String(item.githubState || '').toUpperCase();
  return status === 'done' || state === 'MERGED' || state === 'CLOSED';
};

const getLinkedCount = (item: any) => (item.relatedTickets?.length || 0) + (item.closingIssuesReferences?.length || 0);

const summaryStats = computed(() => {
  if (!props.project) return null;

  const authors = new Set<string>();
  let totalComments = 0;
  let totalLinked = 0;
  let totalItems = 0;

  props.project.items.forEach((item: any) => {
    totalItems++;
    totalComments += item.commentsCount || 0;
    totalLinked += getLinkedCount(item);
    if (item.author?.login) authors.add(item.author.login);
  });

  return {
    totalItems,
    authorsCount: authors.size,
    totalComments,
    totalLinked
  };
});

const collaboratorStats = computed(() => {
  if (!props.project) return [];
  
  const stats = new Map<string, {
    login: string;
    avatarUrl: string;
    totalTasks: number;
    doneTasks: number;
    inProgressTasks: number;
    authoredItems: number;
    linkedTickets: number;
    commentsCount: number;
  }>();

  props.project.items.forEach((item: any) => {
    item.assignees.forEach((assignee: any) => {
      if (!stats.has(assignee.login)) {
        stats.set(assignee.login, {
          login: assignee.login,
          avatarUrl: assignee.avatarUrl,
          totalTasks: 0,
          doneTasks: 0,
          inProgressTasks: 0,
          authoredItems: 0,
          linkedTickets: 0,
          commentsCount: 0
        });
      }
      
      const userStat = stats.get(assignee.login)!;
      userStat.totalTasks++;
      userStat.commentsCount += item.commentsCount || 0;
      userStat.linkedTickets += getLinkedCount(item);
      if (item.author?.login === assignee.login) {
        userStat.authoredItems++;
      }
      if (isDoneItem(item)) {
        userStat.doneTasks++;
      } else if (item.status.toLowerCase() === 'in progress') {
        userStat.inProgressTasks++;
      }
    });
  });

  return Array.from(stats.values()).sort((a, b) => b.totalTasks - a.totalTasks);
});

const authorStats = computed(() => {
  if (!props.project) return [];

  const stats = new Map<string, {
    login: string;
    avatarUrl: string;
    totalTasks: number;
    doneTasks: number;
    inProgressTasks: number;
    authoredItems: number;
    linkedTickets: number;
    commentsCount: number;
  }>();

  props.project.items.forEach((item: any) => {
    const author = item.author;
    if (!author?.login) return;

    if (!stats.has(author.login)) {
      stats.set(author.login, {
        login: author.login,
        avatarUrl: author.avatarUrl,
        totalTasks: 0,
        doneTasks: 0,
        inProgressTasks: 0,
        authoredItems: 0,
        linkedTickets: 0,
        commentsCount: 0
      });
    }

    const userStat = stats.get(author.login)!;
    userStat.authoredItems++;
    userStat.totalTasks++;
    userStat.commentsCount += item.commentsCount || 0;
    userStat.linkedTickets += getLinkedCount(item);
    if (isDoneItem(item)) {
      userStat.doneTasks++;
    } else if (String(item.status || '').toLowerCase() === 'in progress') {
      userStat.inProgressTasks++;
    }
  });

  return Array.from(stats.values()).sort((a, b) => b.authoredItems - a.authoredItems);
});
</script>

<template>
  <div class="px-4 py-2">
    <div v-if="summaryStats" class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
      <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
        <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Items</p>
        <p class="text-2xl font-bold text-tx-main !mb-0">{{ summaryStats.totalItems }}</p>
      </div>
      <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
        <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Authors</p>
        <p class="text-2xl font-bold text-tx-main !mb-0">{{ summaryStats.authorsCount }}</p>
      </div>
      <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
        <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Comments</p>
        <p class="text-2xl font-bold text-tx-main !mb-0">{{ summaryStats.totalComments }}</p>
      </div>
      <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
        <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Linked</p>
        <p class="text-2xl font-bold text-tx-main !mb-0">{{ summaryStats.totalLinked }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <CollaboratorCard 
        v-for="user in collaboratorStats" 
        :key="user.login"
        :user="user"
      />
    </div>

    <div class="mt-8">
      <h3 class="text-lg font-semibold text-tx-main !m-0 mb-4 flex items-center gap-2">
        <font-awesome-icon icon="pen-nib" class="text-primary" />
        Top Authors
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <CollaboratorCard
          v-for="author in authorStats.slice(0, 6)"
          :key="author.login"
          :user="{ ...author, roleLabel: 'Author' }"
        />
      </div>
    </div>
    
    <div v-if="collaboratorStats.length === 0" class="text-center text-tx-muted py-12">
      No assignees found in this project.
    </div>
  </div>
</template>

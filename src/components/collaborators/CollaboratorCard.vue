<script setup lang="ts">
defineProps<{
  user: {
    login: string;
    avatarUrl: string;
    totalTasks: number;
    doneTasks: number;
    inProgressTasks: number;
    authoredItems?: number;
    linkedTickets?: number;
    commentsCount?: number;
    roleLabel?: string;
  };
}>();
</script>

<template>
  <div class="bg-ui-bg/80 border border-ui-border rounded-corner p-6 flex items-start gap-4 hover:border-secondary transition-colors">
    <img :src="user.avatarUrl" class="w-16 h-16 rounded-full border-2 border-primary shadow-sm" />
    <div class="flex-1">
      <div class="flex items-center gap-2 flex-wrap">
        <h3 class="text-lg font-medium text-tx-main !m-0">@{{ user.login }}</h3>
        <span v-if="user.roleLabel" class="px-2 py-0.5 rounded-full border border-ui-border bg-ui-surface/60 text-[10px] font-semibold uppercase tracking-wider text-tx-muted">
          {{ user.roleLabel }}
        </span>
      </div>
      <div class="mt-3 space-y-1.5 text-sm">
        <div class="flex justify-between items-center text-[var(--text)]">
          <span class="flex items-center gap-2">
            <font-awesome-icon :icon="['fas', 'list']" class="text-primary" />
            Total Tasks
          </span>
          <span class="font-mono text-tx-main font-medium">{{ user.totalTasks }}</span>
        </div>
        <div class="flex justify-between items-center text-[var(--text)]">
          <span class="flex items-center gap-2">
            <font-awesome-icon :icon="['fas', 'check-circle']" class="text-green-500" />
            Done
          </span>
          <span class="font-mono text-green-500 font-medium">{{ user.doneTasks }}</span>
        </div>
        <div class="flex justify-between items-center text-[var(--text)]">
          <span class="flex items-center gap-2">
            <font-awesome-icon :icon="['fas', 'spinner']" class="text-blue-500" />
            In Progress
          </span>
          <span class="font-mono text-blue-500 font-medium">{{ user.inProgressTasks }}</span>
        </div>
        <div v-if="typeof user.authoredItems === 'number'" class="flex justify-between items-center text-[var(--text)]">
          <span class="flex items-center gap-2">
            <font-awesome-icon :icon="['fas', 'pen-nib']" class="text-secondary" />
            Authored
          </span>
          <span class="font-mono text-secondary font-medium">{{ user.authoredItems }}</span>
        </div>
        <div v-if="typeof user.linkedTickets === 'number'" class="flex justify-between items-center text-[var(--text)]">
          <span class="flex items-center gap-2">
            <font-awesome-icon :icon="['fas', 'link']" class="text-cyan-500" />
            Linked Tickets
          </span>
          <span class="font-mono text-cyan-500 font-medium">{{ user.linkedTickets }}</span>
        </div>
        <div v-if="typeof user.commentsCount === 'number'" class="flex justify-between items-center text-[var(--text)]">
          <span class="flex items-center gap-2">
            <font-awesome-icon :icon="['fas', 'comments']" class="text-amber-500" />
            Comments
          </span>
          <span class="font-mono text-amber-500 font-medium">{{ user.commentsCount }}</span>
        </div>
      </div>
      
      <div class="mt-4 w-full bg-ui-surface h-1.5 rounded-full overflow-hidden">
        <div 
           class="h-full bg-gradient-to-br from-secondary to-primary transition-all duration-500 ease-out" 
           :style="{ width: `${(user.doneTasks / user.totalTasks) * 100}%` }"
        ></div>
      </div>
    </div>
  </div>
</template>

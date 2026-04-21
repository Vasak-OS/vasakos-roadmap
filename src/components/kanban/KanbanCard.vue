<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  item: any;
}>();

const repoName = computed(() => {
  if (!props.item?.url) return '';
  try {
    // URL exp: https://github.com/Vasak-OS/vasak-desktop/issues/15
    const parts = props.item.url.split('/');
    return parts[4] || '';
  } catch(e) {
    return '';
  }
});

const githubLinkLabel = computed(() => {
  const url = props.item?.url || '';
  if (url.includes('/pull/')) return 'Open pull request on GitHub';
  if (url.includes('/issues/')) return 'Open issue on GitHub';
  return 'Open on GitHub';
});
</script>

<template>
  <div class="bg-ui-bg/80 border border-ui-border p-3.5 rounded-lg shadow-sm hover:border-ui-border hover:shadow-md transition-all cursor-pointer group relative flex flex-col justify-between">
    <div class="flex justify-between items-start gap-2 mb-2">
      <a :href="item.url" target="_blank" class="text-[14px] leading-snug font-medium text-tx-main hover:text-primary transition-colors no-underline line-clamp-3">
        {{ item.title }}
      </a>
    </div>

    <div v-if="item.author || item.repository" class="mb-2 flex flex-wrap items-center gap-2 text-[10px] text-tx-muted">
      <span v-if="item.author" class="inline-flex items-center gap-1 rounded-full border border-ui-border bg-ui-surface/60 px-2 py-0.5">
        <span class="h-1.5 w-1.5 rounded-full bg-secondary"></span>
        @{{ item.author.login }}
      </span>
      <span v-if="item.repository" class="inline-flex items-center gap-1 rounded-full border border-ui-border bg-ui-surface/60 px-2 py-0.5 capitalize">
        {{ item.repository.nameWithOwner || item.repository.name }}
      </span>
    </div>
    
    <div class="flex flex-wrap gap-1.5 mb-3">
      <span 
        v-for="label in item.labels" 
        :key="label.name"
        class="px-2 py-0.5 text-[10px] font-bold rounded-full border border-black/10 dark:border-white/10 flex items-center gap-1.5"
        :style="{ backgroundColor: `#${label.color}20`, color: `var(--text-h)` }"
      >
        <span class="w-1.5 h-1.5 rounded-full" :style="{ backgroundColor: `#${label.color}` }"></span>
        {{ label.name }}
      </span>
    </div>

    <div v-if="item.commentsCount || item.relatedTickets?.length || item.closingIssuesReferences?.length || item.reviewsCount" class="mb-3 flex flex-wrap gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-tx-muted">
      <span v-if="item.commentsCount" class="rounded-full border border-ui-border bg-ui-surface/60 px-2 py-0.5">
        {{ item.commentsCount }} comments
      </span>
      <span v-if="item.relatedTickets?.length" class="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-cyan-300">
        {{ item.relatedTickets.length }} related
      </span>
      <span v-if="item.closingIssuesReferences?.length" class="rounded-full border border-secondary/30 bg-secondary/10 px-2 py-0.5 text-secondary">
        closes {{ item.closingIssuesReferences.length }}
      </span>
      <span v-if="item.reviewsCount" class="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-300">
        {{ item.reviewsCount }} reviews
      </span>
    </div>
    
    <div class="flex justify-between items-center mt-auto">
      <span class="text-xs font-mono text-tx-muted opacity-80 flex flex-row gap-2 mt-1">
        <span>#{{ item.number }}</span>
        <span v-if="repoName" class="text-[10px] lowercase font-sans font-semibold text-secondary opacity-90">{{ repoName }}</span>
      </span>
      <div class="flex items-center gap-3">
        <a
          v-if="item.url"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="githubLinkLabel"
          :title="githubLinkLabel"
          class="text-tx-muted hover:text-primary transition-colors"
        >
          <font-awesome-icon :icon="['fab', 'github']" class="w-4 h-4" />
        </a>

        <div class="flex -space-x-2 overflow-hidden items-end">
        <img 
          v-for="user in item.assignees" 
          :key="user.login"
          :src="user.avatarUrl" 
          :title="user.login"
          class="inline-block h-6 w-6 rounded-full"
        />
        </div>
      </div>
    </div>
  </div>
</template>

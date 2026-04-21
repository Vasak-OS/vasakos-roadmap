<script setup lang="ts">
import { computed } from 'vue';
import MetricsChart from '@/components/metrics/MetricsChart.vue';

const props = defineProps<{
  project: any;
}>();

// Catppuccin Macchiato Palette helper
const catColors = {
  rosewater: '#f5e0dc',
  flamingo: '#f2cdcd',
  pink: '#f5c2e7',
  mauve: '#cba6f7',
  red: '#f38ba8',
  maroon: '#eba0ac',
  peach: '#fab387',
  yellow: '#f9e2af',
  green: '#a6e3a1',
  teal: '#94e2d5',
  sky: '#89dceb',
  sapphire: '#74c7ec',
  blue: '#89b4fa',
  lavender: '#b4befe',
  text: '#cdd6f4',
  subtext1: '#bac2de',
  subtext0: '#a6adc8',
  overlay2: '#9399b2',
  overlay1: '#7f849c',
  overlay0: '#6c7086',
};

// Default generic palette for distribution charts
const orderedPalette = [
  catColors.mauve, catColors.blue, catColors.green, catColors.peach, 
  catColors.yellow, catColors.red, catColors.teal, catColors.lavender,
  catColors.flamingo, catColors.pink
];

const getRepoName = (item: any) => item.repository?.nameWithOwner || item.repository?.name || item.url?.split('/').slice(3, 5).join('/') || 'Unknown';

const getAuthorLogin = (item: any) => item.author?.login || 'Unknown';

const getLinkedCount = (item: any) => (item.relatedTickets?.length || 0) + (item.closingIssuesReferences?.length || 0);

const isPullRequest = (item: any) => String(item.url || '').includes('/pull/');

const isIssue = (item: any) => String(item.url || '').includes('/issues/');

const projectSummary = computed(() => {
  if (!props.project) return null;

  const repos = new Map<string, number>();
  const authors = new Map<string, number>();
  let totalComments = 0;
  let totalLinked = 0;
  let totalReviews = 0;
  let totalItems = 0;
  let totalPRs = 0;
  let totalIssues = 0;

  props.project.items.forEach((item: any) => {
    totalItems++;
    totalComments += item.commentsCount || 0;
    totalLinked += getLinkedCount(item);
    totalReviews += item.reviewsCount || 0;

    const repoName = getRepoName(item);
    repos.set(repoName, (repos.get(repoName) || 0) + 1);

    const authorLogin = getAuthorLogin(item);
    authors.set(authorLogin, (authors.get(authorLogin) || 0) + 1);

    if (isPullRequest(item)) totalPRs++;
    if (isIssue(item)) totalIssues++;
  });

  const topRepo = [...repos.entries()].sort((a, b) => b[1] - a[1])[0] || ['Unknown', 0];

  return {
    totalItems,
    totalRepos: repos.size,
    totalAuthors: authors.size,
    totalComments,
    totalLinked,
    totalReviews,
    totalPRs,
    totalIssues,
    topRepo
  };
});

const repositoryData = computed(() => {
  if (!props.project) return null;

  const counts: Record<string, number> = {};
  props.project.items.forEach((item: any) => {
    const repoName = getRepoName(item);
    counts[repoName] = (counts[repoName] || 0) + 1;
  });

  const labels = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 10);
  return {
    labels,
    datasets: [{
      label: 'Items by repository',
      data: labels.map(label => counts[label]),
      backgroundColor: catColors.sapphire,
      borderRadius: 6
    }]
  };
});

const authorData = computed(() => {
  if (!props.project) return null;

  const counts: Record<string, number> = {};
  props.project.items.forEach((item: any) => {
    const authorLogin = getAuthorLogin(item);
    counts[authorLogin] = (counts[authorLogin] || 0) + 1;
  });

  const labels = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 10);
  return {
    labels,
    datasets: [{
      label: 'Items authored',
      data: labels.map(label => counts[label]),
      backgroundColor: catColors.mauve,
      borderRadius: 6
    }]
  };
});

// 1. Board Distribution (Progreso del Proyecto)
const statusData = computed(() => {
  if (!props.project) return null;
  const counts: Record<string, number> = {};
  props.project.items.forEach((item: any) => counts[item.status] = (counts[item.status] || 0) + 1);
  const labels = Object.keys(counts);
  const data = Object.values(counts);
  const colors = labels.map(l => {
    if (l === 'Todo') return catColors.mauve;
    if (l === 'In Progress') return catColors.blue;
    if (l === 'Done' || l === 'CLOSED') return catColors.green;
    if (l === 'No Status') return catColors.overlay0;
    return catColors.lavender;
  });

  return {
    labels,
    datasets: [{ data, backgroundColor: colors, borderWidth: 0, hoverOffset: 4 }]
  };
});

// 2. Workload by Developer
const workloadData = computed(() => {
  if (!props.project) return null;
  const counts: Record<string, number> = {};
  props.project.items.forEach((item: any) => {
    if (item.assignees && item.assignees.length > 0) {
      item.assignees.forEach((a: any) => counts[a.login] = (counts[a.login] || 0) + 1);
    } else {
      counts['Unassigned'] = (counts['Unassigned'] || 0) + 1;
    }
  });

  return {
    labels: Object.keys(counts),
    datasets: [{
      label: 'Total Tickets',
      data: Object.values(counts),
      backgroundColor: catColors.sapphire,
      borderRadius: 4
    }]
  };
});

// 3. Workload State by Developer
const workloadStateData = computed(() => {
  if (!props.project) return null;
  const statusSet = new Set<string>();
  const userMap: Record<string, Record<string, number>> = {};

  props.project.items.forEach((item: any) => {
    statusSet.add(item.status);
    const users = item.assignees && item.assignees.length > 0 ? item.assignees.map((a:any) => a.login) : ['Unassigned'];
    users.forEach((u: string) => {
      if (!userMap[u]) userMap[u] = {};
      userMap[u][item.status] = (userMap[u][item.status] || 0) + 1;
    });
  });

  const users = Object.keys(userMap);
  const datasets = Array.from(statusSet).map((status, i) => {
    let color = orderedPalette[i % orderedPalette.length];
    if (status === 'Done') color = catColors.green;
    if (status === 'Todo') color = catColors.mauve;
    if (status === 'In Progress') color = catColors.blue;

    return {
      label: status,
      data: users.map(u => userMap[u][status] || 0),
      backgroundColor: color
    };
  });

  return { labels: users, datasets };
});

const stackedOptions = { scales: { x: { stacked: true }, y: { stacked: true } } };

// 4. Effort by Type (Labels)
const effortByTypeData = computed(() => {
  if (!props.project) return null;
  const counts: Record<string, number> = {};
  const colorMap: Record<string, string> = {};
  
  props.project.items.forEach((item: any) => {
    item.labels.forEach((l: any) => {
      counts[l.name] = (counts[l.name] || 0) + 1;
      colorMap[l.name] = `#${l.color}`;
    });
  });

  return {
    labels: Object.keys(counts),
    datasets: [{
      data: Object.values(counts),
      backgroundColor: Object.keys(counts).map(l => colorMap[l]),
      borderWidth: 0
    }]
  };
});

// 5. Orphan vs Assigned
const orphanData = computed(() => {
  if (!props.project) return null;
  let orphan = 0, assigned = 0;
  props.project.items.forEach((item: any) => {
    if (!item.assignees || item.assignees.length === 0) orphan++;
    else assigned++;
  });
  
  return {
    labels: ['Orphan (Unassigned)', 'Assigned'],
    datasets: [{
      data: [orphan, assigned],
      backgroundColor: [catColors.yellow, catColors.mauve],
      borderWidth: 0,
      hoverOffset: 4,
      circumference: 180,
      rotation: 270
    }]
  };
});

// 6. Bottleneck by Label
const bottleneckData = computed(() => {
  if (!props.project) return null;
  const statusSet = new Set<string>();
  const labelMap: Record<string, Record<string, number>> = {};

  props.project.items.forEach((item: any) => {
    statusSet.add(item.status);
    item.labels.forEach((l: any) => {
      if (!labelMap[l.name]) labelMap[l.name] = {};
      labelMap[l.name][item.status] = (labelMap[l.name][item.status] || 0) + 1;
    });
  });

  const labels = Object.keys(labelMap);
  const datasets = Array.from(statusSet).map((status, i) => {
    let color = orderedPalette[i % orderedPalette.length];
    if (status === 'Done') color = catColors.green;
    if (status === 'Todo') color = catColors.mauve;
    if (status === 'In Progress') color = catColors.blue;

    return {
      label: status,
      data: labels.map(l => labelMap[l][status] || 0),
      backgroundColor: color
    };
  });

  return { labels, datasets };
});

// 7. GitHub Resolution Rate
const resolutionRateData = computed(() => {
  if (!props.project) return null;
  const counts: Record<string, number> = { OPEN: 0, CLOSED: 0, MERGED: 0 };
  props.project.items.forEach((i: any) => counts[i.githubState] = (counts[i.githubState] || 0) + 1);
  
  return {
    labels: ['Open', 'Closed', 'Merged'],
    datasets: [{
      data: [counts.OPEN, counts.CLOSED, counts.MERGED],
      backgroundColor: [catColors.blue, catColors.red, catColors.green],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };
});

// 8. Radar Developer Focus
const radarData = computed(() => {
  if (!props.project) return null;

  const topDevsLimit = 5;
  const devWorkload: Record<string, number> = {};
  const devLabelCounts: Record<string, Record<string, number>> = {};
  const allLabels = new Set<string>();

  props.project.items.forEach((item: any) => {
    item.labels.forEach((l: any) => allLabels.add(l.name));
    if (item.assignees) {
      item.assignees.forEach((a: any) => {
        devWorkload[a.login] = (devWorkload[a.login] || 0) + 1;
        if (!devLabelCounts[a.login]) devLabelCounts[a.login] = {};
        item.labels.forEach((l: any) => {
          devLabelCounts[a.login][l.name] = (devLabelCounts[a.login][l.name] || 0) + 1;
        });
      });
    }
  });

  const labelsArr = Array.from(allLabels);
  if (labelsArr.length === 0) return null;

  const topDevs = Object.keys(devWorkload)
    .sort((a, b) => devWorkload[b] - devWorkload[a])
    .slice(0, topDevsLimit);

  const datasets = topDevs.map((dev, i) => {
    const color = orderedPalette[i % orderedPalette.length];
    return {
      label: dev,
      data: labelsArr.map(l => devLabelCounts[dev]?.[l] || 0),
      backgroundColor: `${color}40`,
      borderColor: color,
      pointBackgroundColor: color,
      borderWidth: 2
    };
  });

  return { labels: labelsArr, datasets };
});

const radarOptions = {
  scales: {
    r: {
      ticks: { display: false },
      grid: { color: 'var(--use-text-muted)' },
      pointLabels: { color: 'var(--use-text-main)', font: { family: "system-ui, 'Segoe UI', Roboto, sans-serif" } },
      angleLines: { color: 'var(--use-text-muted)' }
    }
  }
};
</script>

<template>
  <div class="px-4 h-full overflow-y-auto custom-scrollbar w-full">
    <div v-if="project" class="flex flex-col gap-6 w-full">

      <div v-if="projectSummary" class="grid grid-cols-2 lg:grid-cols-6 gap-2">
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Items</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ projectSummary.totalItems }}</p>
        </div>
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Repos</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ projectSummary.totalRepos }}</p>
        </div>
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Authors</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ projectSummary.totalAuthors }}</p>
        </div>
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Comments</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ projectSummary.totalComments }}</p>
        </div>
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Linked</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ projectSummary.totalLinked }}</p>
        </div>
        <div class="rounded-corner border border-ui-border bg-ui-bg/80 p-4">
          <p class="text-[10px] uppercase tracking-wider text-tx-muted !mb-1">Reviews</p>
          <p class="text-2xl font-bold text-tx-main !mb-0">{{ projectSummary.totalReviews }}</p>
        </div>
      </div>
      
      <!-- Section 1: Overview -->
      <div>
        <h2 class="text-xl font-bold text-tx-main mb-6 flex items-center gap-2">
          <font-awesome-icon :icon="['fas', 'chart-pie']" class="text-secondary" />
          Overview & Health
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
          <MetricsChart 
            v-if="statusData" title="Board Distribution" :icon="['fas', 'table-columns']" type="doughnut" :chartData="statusData" 
          />
          <MetricsChart 
            v-if="resolutionRateData" title="GitHub Resolution Rate" :icon="['fab', 'github']" type="doughnut" :chartData="resolutionRateData" 
          />
          <MetricsChart 
            v-if="orphanData" title="Orphan vs Assigned" :icon="['fas', 'users']" type="doughnut" :chartData="orphanData" 
          />
        </div>
      </div>

      <!-- Section 2: Workload -->
      <div>
        <h2 class="text-xl font-bold text-tx-main mb-6 flex items-center gap-2">
          <font-awesome-icon :icon="['fas', 'user-group']" class="text-secondary" />
          Team Workloads
        </h2>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-2">
          <MetricsChart 
            v-if="workloadData" title="Total Tickets per Developer" :icon="['fas', 'user-group']" type="bar" :chartData="workloadData" :chartOptions="{ plugins: { legend: { display: false } } }" class="min-h-[350px]"
          />
          <MetricsChart 
            v-if="workloadStateData" title="Tickets Status by Developer" :icon="['fas', 'gauge-high']" type="bar" :chartData="workloadStateData" :chartOptions="stackedOptions" class="min-h-[350px]"
          />
        </div>
      </div>

      <div>
        <h2 class="text-xl font-bold text-tx-main mb-6 flex items-center gap-2">
          <font-awesome-icon :icon="['fas', 'code-branch']" class="text-secondary" />
          Repository & Authorship
        </h2>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-2">
          <MetricsChart
            v-if="repositoryData && repositoryData.labels.length > 0"
            title="Items by Repository"
            :icon="['fab', 'github']"
            type="bar"
            :chartData="repositoryData"
            :chartOptions="{ indexAxis: 'y', plugins: { legend: { display: false } } }"
            class="min-h-[350px]"
          />
          <MetricsChart
            v-if="authorData && authorData.labels.length > 0"
            title="Items by Author"
            :icon="['fas', 'pen-nib']"
            type="bar"
            :chartData="authorData"
            :chartOptions="{ indexAxis: 'y', plugins: { legend: { display: false } } }"
            class="min-h-[350px]"
          />
        </div>
      </div>

      <!-- Section 3: Labels & Focus -->
      <div>
        <h2 class="text-xl font-bold text-tx-main mb-6 flex items-center gap-2">
          <font-awesome-icon :icon="['fas', 'gauge-high']" class="text-secondary" />
          Effort & Bottlenecks
        </h2>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-2">
          <MetricsChart 
            v-if="effortByTypeData && effortByTypeData.labels.length > 0" title="Effort by Label" :icon="['fas', 'tag']" type="polarArea" :chartData="effortByTypeData" :chartOptions="{ plugins: { legend: { position: 'bottom' } } }" 
          />
          <MetricsChart 
             v-if="bottleneckData && bottleneckData.labels.length > 0" title="Status Bottleneck by Label" :icon="['fas', 'spinner']" type="bar" :chartData="bottleneckData" :chartOptions="stackedOptions" class="lg:col-span-2 min-h-[350px]"
          />
        </div>
        
        <div class="mt-2">
          <MetricsChart 
            v-if="radarData" title="Developer Focus Area (Top 5)" :icon="['fas', 'chart-pie']" type="radar" :chartData="radarData" :chartOptions="radarOptions" class="min-h-[500px]"
          />
        </div>
      </div>

    </div>
    
    <div v-else class="flex justify-center items-center h-64 text-tx-muted w-full">
      No project selected or data available.
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, shallowRef } from 'vue';
import Chart from 'chart.js/auto';

const props = defineProps<{
  project: any;
}>();

const statusChartRef = ref<HTMLCanvasElement | null>(null);
const chartInstance = shallowRef<Chart | null>(null);

const renderChart = () => {
  if (!statusChartRef.value || !props.project) return;
  
  if (chartInstance.value) {
    chartInstance.value.destroy();
  }

  const counts: Record<string, number> = {};
  props.project.items.forEach((item: any) => {
    counts[item.status] = (counts[item.status] || 0) + 1;
  });
  
  const labels = Object.keys(counts);
  const data = Object.values(counts);

  const colors = labels.map(l => {
    if (l === 'Todo') return '#a855f7'; // purple-500
    if (l === 'In Progress') return '#3b82f6'; // blue-500
    if (l === 'Done' || l === 'Closed') return '#22c55e'; // green-500
    return '#6b7280'; // gray-500
  });

  const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const textColor = isDark ? '#f3f4f6' : '#08060d';

  chartInstance.value = new Chart(statusChartRef.value, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            color: textColor,
            font: {
              family: "system-ui, 'Segoe UI', Roboto, sans-serif"
            }
          }
        }
      }
    }
  });
};

onMounted(() => {
  renderChart();
});

watch(() => props.project, () => {
  renderChart();
}, { deep: true });

</script>

<template>
  <div class="p-8">
    <div class="bg-[var(--social-bg)] rounded-xl border border-[var(--border)] p-6 max-w-2xl mx-auto">
      <h3 class="text-lg font-medium text-[var(--text-h)] mb-6">Tasks by Status</h3>
      <div class="h-64 relative">
        <canvas ref="statusChartRef"></canvas>
      </div>
    </div>
  </div>
</template>

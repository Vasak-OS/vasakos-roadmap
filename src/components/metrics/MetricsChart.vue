<script setup lang="ts">
import { ref, onMounted, watch, shallowRef } from 'vue';
import Chart, { type ChartTypeRegistry } from 'chart.js/auto';

const props = defineProps<{
  title: string;
  icon?: any;
  type: keyof ChartTypeRegistry;
  chartData: any;
  chartOptions?: any;
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const chartInstance = shallowRef<Chart | null>(null);

const renderChart = () => {
  if (!canvasRef.value || !props.chartData) return;
  
  if (chartInstance.value) {
    chartInstance.value.destroy();
  }

  // Use the native CSS variables defined by the user
  const textColor = 'var(--use-text-main)';
  // To avoid grid lines being too aggressive, we'll use a slightly transparent version of text-muted if canvas parsing fails it, but CSS var should be fine
  const gridColor = 'var(--use-text-muted)';

  const isAxisChart = ['bar', 'line', 'scatter', 'bubble'].includes(props.type);

  const basePlugins = {
    legend: {
      position: isAxisChart ? 'top' : 'right',
      labels: {
        color: textColor,
        font: { family: "system-ui, 'Segoe UI', Roboto, sans-serif" }
      }
    }
  };

  const mergedOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      ...basePlugins,
      ...(props.chartOptions?.plugins || {})
    },
    ...props.chartOptions
  };

  if (isAxisChart) {
    mergedOptions.scales = {
      x: {
        ticks: { color: textColor },
        grid: { color: gridColor },
        stacked: props.chartOptions?.scales?.x?.stacked || false
      },
      y: {
        ticks: { color: textColor },
        grid: { color: gridColor },
        stacked: props.chartOptions?.scales?.y?.stacked || false
      }
    };
  }

  chartInstance.value = new Chart(canvasRef.value, {
    type: props.type as any,
    data: props.chartData,
    options: mergedOptions
  });
};

onMounted(() => renderChart());
watch(() => props.chartData, () => renderChart(), { deep: true });
watch(() => props.type, () => renderChart());
</script>

<template>
  <div class="bg-ui-bg/80 rounded-corner border border-ui-border p-6 flex flex-col hover:border-secondary transition-colors h-full shadow-sm">
    <h3 class="text-sm font-semibold text-tx-main uppercase tracking-wider mb-6 flex items-center gap-2">
      <font-awesome-icon v-if="icon" :icon="icon" class="text-primary h-3.5 w-3.5" />
      <span>{{ title }}</span>
    </h3>
    <div class="flex-1 relative min-h-[250px] w-full">
      <canvas ref="canvasRef"></canvas>
    </div>
  </div>
</template>

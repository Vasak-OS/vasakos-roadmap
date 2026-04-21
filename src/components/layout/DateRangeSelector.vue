<script setup lang="ts">
defineProps<{
  mode: 'last-30' | 'last-90' | 'custom';
  customStart: string;
  customEnd: string;
}>();

defineEmits<{
  (event: 'update:mode', value: 'last-30' | 'last-90' | 'custom'): void;
  (event: 'update:customStart', value: string): void;
  (event: 'update:customEnd', value: string): void;
}>();

const presets = [
  { id: 'last-30', label: 'Ultimo mes' },
  { id: 'last-90', label: 'Ultimos 3 meses' },
  { id: 'custom', label: 'Personalizado' }
] as const;
</script>

<template>
  <section class="inline-flex flex-col gap-2 rounded-full border border-ui-border bg-ui-bg/90 px-2 py-2 shadow-lg backdrop-blur-sm">
    <div class="flex flex-wrap items-center justify-center gap-2">
      <button
        v-for="preset in presets"
        :key="preset.id"
        type="button"
        @click="$emit('update:mode', preset.id)"
        class="inline-flex items-center justify-center rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-all duration-200"
        :class="[
          mode === preset.id
            ? 'border-secondary bg-primary text-tx-on-primary shadow-sm'
            : 'border-ui-border bg-ui-bg text-tx-main hover:border-secondary hover:text-secondary'
        ]"
      >
        {{ preset.label }}
      </button>
    </div>

    <div v-if="mode === 'custom'" class="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <label class="flex flex-col gap-1 text-[10px] font-semibold uppercase tracking-wider text-tx-muted">
        Desde
        <input
          :value="customStart"
          type="date"
          @input="$emit('update:customStart', ($event.target as HTMLInputElement).value)"
          class="rounded-full border border-ui-border bg-ui-bg px-3 py-1.5 text-xs text-tx-main outline-none focus:border-secondary"
        />
      </label>

      <label class="flex flex-col gap-1 text-[10px] font-semibold uppercase tracking-wider text-tx-muted">
        Hasta
        <input
          :value="customEnd"
          type="date"
          @input="$emit('update:customEnd', ($event.target as HTMLInputElement).value)"
          class="rounded-full border border-ui-border bg-ui-bg px-3 py-1.5 text-xs text-tx-main outline-none focus:border-secondary"
        />
      </label>
    </div>
  </section>
</template>
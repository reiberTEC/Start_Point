<script setup>
import { computed } from "vue";

const props = defineProps({
  count: { type: Number, default: 18 },
});

const particles = computed(() =>
  Array.from({ length: props.count }, (_, i) => ({
    id: i,
    x: `${(i * 37 + 11) % 100}%`,
    delay: `${(i % 9) * -1.4}s`,
    dur: `${10 + (i % 7) * 1.6}s`,
    drift: `${((i % 5) - 2) * 28}px`,
  })),
);
</script>

<template>
  <div class="p3-particles" aria-hidden="true">
    <span
      v-for="p in particles"
      :key="p.id"
      :style="{ '--x': p.x, '--delay': p.delay, '--dur': p.dur, '--drift': p.drift }"
    />
  </div>
</template>

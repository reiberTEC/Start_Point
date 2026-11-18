<script setup>
import AuraCursor from "@/components/AuraCursor.vue";
import { useSettings } from "@/composables/useSettings";

useSettings();
</script>

<template>
  <AuraCursor />
  <RouterView v-slot="{ Component, route }">
    <Transition name="page" mode="out-in">
      <component :is="Component" :key="route.matched[0]?.path" />
    </Transition>
  </RouterView>
</template>

<style>
.page-enter-active {
  transition:
    opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    filter 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}
.page-leave-active {
  transition:
    opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.page-enter-from {
  opacity: 0;
  transform: translateX(24px) skewX(-3deg) scale(0.985);
  filter: brightness(1.45) saturate(1.3);
}
.page-leave-to {
  opacity: 0;
  transform: translateX(-14px) skewX(2deg);
}
@media (prefers-reduced-motion: reduce) {
  .page-enter-from,
  .page-leave-to {
    transform: none;
    filter: none;
  }
}
</style>

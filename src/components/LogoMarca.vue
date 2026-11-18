<script setup>
defineProps({
  compact: { type: Boolean, default: false },
});
</script>

<template>
  <span class="logo-marca inline-flex items-center gap-2.5" :class="{ 'logo-compact': compact }">
    <svg viewBox="0 0 64 64" class="logo-mark" aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" fill="#e6283a" />
      <path d="M32 50c-8-8.6-12.5-14.4-12.5-20.6a12.5 12.5 0 0 1 25 0C44.5 35.6 40 41.4 32 50z" fill="#fff" />
      <circle cx="32" cy="29.5" r="4.6" fill="#051630" />
    </svg>
    <span class="logo-word">
      geo<span class="logo-accent">negocio</span>
    </span>
  </span>
</template>

<style scoped>
.logo-mark {
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  box-shadow: 0 0 14px rgb(230 40 58 / 0.45);
}
.logo-word {
  font-family: "Barlow Condensed", sans-serif;
  font-weight: 800;
  font-style: italic;
  font-size: 1.35rem;
  letter-spacing: 0.02em;
  text-transform: lowercase;
  color: #fff;
  line-height: 1;
  transform: skewX(-4deg);
}
.logo-accent {
  color: #00d2ff;
}
.logo-compact {
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
}
.logo-compact .logo-mark {
  width: 1.85rem;
  height: 1.85rem;
}
.logo-compact .logo-word {
  display: flex;
  flex-direction: column;
  font-size: 1.05rem;
  line-height: 0.85;
  max-width: none;
}
</style>

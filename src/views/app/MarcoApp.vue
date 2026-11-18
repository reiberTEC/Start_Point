<script setup>
import { computed } from "vue";
import CambioTema from "@/components/CambioTema.vue";
import LogoMarca from "@/components/LogoMarca.vue";
import { useAuth } from "@/composables/useAuth";
import { useRoute } from "vue-router";

const { user } = useAuth();
const route = useRoute();

const tabs = [
  { to: "/app/lugar", label: "Lugar", hint: "Mapa y análisis" },
  { to: "/app/comida", label: "Comida", hint: "Mejores zonas" },
  { to: "/app/perfil", label: "Ajustes", hint: "Tu cuenta" },
];

const dateHud = computed(() =>
  new Date().toLocaleDateString("es-MX", { weekday: "short", day: "2-digit", month: "short" }).toUpperCase(),
);

function isActive(to) {
  return route.path.startsWith(to);
}
</script>

<template>
  <div class="env-p3r app-shell">
    <span class="p3-slash" aria-hidden="true" />

    <aside class="p3-nav app-nav" aria-label="Navegación">
      <RouterLink to="/" class="app-nav-brand" aria-label="GeoNegocio">
        <LogoMarca compact />
      </RouterLink>
      <nav class="app-nav-list">
        <RouterLink
          v-for="t in tabs"
          :key="t.to"
          :to="t.to"
          class="p3-nav-link app-nav-item"
          :class="{ 'is-active': isActive(t.to) }"
        >
          <span class="app-nav-label">{{ t.label }}</span>
          <span class="app-nav-hint">{{ t.hint }}</span>
        </RouterLink>
      </nav>
      <div class="app-nav-foot">
        <CambioTema />
      </div>
    </aside>

    <header class="app-topbar">
      <p class="p3-date hidden sm:block">{{ dateHud }} · EN LÍNEA</p>
      <p class="p3-wallet">{{ user?.name || "Operador" }}</p>
      <CambioTema class="md:hidden" />
    </header>

    <main class="app-main">
      <RouterView v-slot="{ Component }">
        <Transition name="p3-sweep" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100svh;
  overflow: hidden;
  display: grid;
  grid-template-columns: 8.25rem 1fr;
  grid-template-rows: 1fr;
  grid-template-areas: "nav main";
}

.app-nav {
  grid-area: nav;
  position: relative !important;
  inset: auto !important;
  width: 100% !important;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  gap: 1.1rem;
  padding: 1rem 0.45rem 1rem 0.35rem;
  z-index: 50;
}

.app-nav-brand {
  display: block;
  padding: 0 0.35rem;
}

.app-nav-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0 0.15rem;
}

.app-nav-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0.6rem 0.45rem;
}

.app-nav-label {
  font-size: clamp(1rem, 1.35vw, 1.25rem);
  line-height: 1;
}

.app-nav-hint {
  margin-top: 0.2rem;
  font-size: 0.5rem;
  font-weight: 700;
  font-style: normal;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgb(0 210 255 / 0.45);
}

.app-nav-foot {
  display: flex;
  justify-content: center;
  margin-top: auto;
  padding-bottom: 0.25rem;
}

.app-topbar {
  position: absolute;
  top: 0.55rem;
  right: 0.75rem;
  z-index: 80;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  pointer-events: none;
}
.app-topbar > * {
  pointer-events: auto;
}

.app-main {
  grid-area: main;
  position: relative;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

@media (max-width: 767px) {
  .app-shell {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr auto;
    grid-template-areas:
      "main"
      "nav";
  }
  .app-nav {
    flex-direction: row;
    align-items: center;
    justify-content: space-around;
    padding: 0.4rem 0.5rem;
    clip-path: none !important;
    border: 1px solid rgb(0 210 255 / 0.22);
  }
  .app-nav-brand,
  .app-nav-foot {
    display: none;
  }
  .app-nav-list {
    flex-direction: row;
    width: 100%;
    justify-content: space-around;
  }
  .app-nav-item {
    align-items: center;
  }
  .app-nav-hint {
    display: none;
  }
  .app-nav-label {
    font-size: 0.75rem;
  }
  .app-topbar {
    top: 0.4rem;
    right: 0.5rem;
    left: 0.5rem;
    justify-content: space-between;
  }
}
</style>

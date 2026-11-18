<script setup>
import { useRouter } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import { useSettings } from "@/composables/useSettings";

const router = useRouter();
const { user, logout } = useAuth();
const { dark, weights, resetWeights } = useSettings();

const weightLabels = {
  traffic: { label: "Flujo de personas", hint: "TomTom Traffic" },
  demand: { label: "Demanda en la zona", hint: "Rappi · Uber Eats" },
  competition: { label: "Poca competencia", hint: "Google Places" },
  quality: { label: "Calidad de la competencia", hint: "Calificaciones" },
};

function signOut() {
  logout();
  router.push("/");
}
</script>

<template>
  <div class="app-fill app-scroll">
    <div class="mx-auto max-w-3xl">
      <p class="p3-hint">Tu cuenta</p>
      <h1 class="hud-title mt-1 text-[clamp(1.75rem,4vw,2.85rem)] text-white">
        Ajustes <span class="text-[#00d2ff]">personales</span>
      </h1>
      <p class="mt-2 text-sm text-[#a8c8e0]">Preferencias, importancia del índice y sesión.</p>

      <div class="p3-panel mt-6 flex items-center gap-4 p-5">
        <span class="grid h-14 w-14 place-items-center bg-[#e6283a] text-2xl font-black italic text-white shadow-[0_0_18px_rgb(230_40_58_/_0.45)]">
          {{ user?.name?.charAt(0)?.toUpperCase() }}
        </span>
        <div>
          <p class="text-lg font-bold uppercase italic">{{ user?.name }}</p>
          <p class="text-sm text-mute">{{ user?.email }}</p>
        </div>
      </div>

      <div class="p3-panel mt-4 divide-y divide-[#00d2ff]/15">
        <div class="flex items-center justify-between p-5">
          <div>
            <p class="text-sm font-bold uppercase italic">Modo oscuro</p>
            <p class="text-xs text-mute">Tonos suaves para la noche.</p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="dark"
            aria-label="Modo oscuro"
            class="relative h-7 w-12 bg-black/40 transition-colors duration-300"
            :class="dark ? '!bg-[#00d2ff]' : ''"
            @click="dark = !dark"
          >
            <span
              class="absolute top-0.5 left-0.5 h-6 w-6 bg-white shadow transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              :class="dark ? 'translate-x-5' : ''"
            />
          </button>
        </div>

        <div class="p-5">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-sm font-bold uppercase italic">¿Qué es más importante?</p>
              <p class="text-xs text-mute">Ajusta cómo se calcula el índice.</p>
            </div>
            <button type="button" class="text-[11px] font-bold uppercase text-[#00d2ff] hover:underline" @click="resetWeights">
              Restablecer
            </button>
          </div>
          <div class="mt-5 space-y-4">
            <label v-for="(meta, key) in weightLabels" :key="key" class="block">
              <span class="flex justify-between text-xs">
                <span>{{ meta.label }} <span class="text-mute">· {{ meta.hint }}</span></span>
                <span class="tabular-nums text-[#00d2ff]">{{ Math.round(weights[key] * 100) }}</span>
              </span>
              <input v-model.number="weights[key]" type="range" min="0" max="0.6" step="0.05" class="mt-2 w-full accent-[#00d2ff]" />
            </label>
          </div>
        </div>

        <div class="p-5">
          <p class="text-sm font-bold uppercase italic">Definición de terminado (DoD)</p>
          <ul class="mt-3 space-y-2 text-xs text-[#a8c8e0]">
            <li>Build y flujo Lugar usable (área → concepto → IVC + ventas).</li>
            <li>Evaluación: SUS ≥ 68 y utilidad ≥ 75 % (n = 10–15).</li>
            <li>Ventas estimadas: escenarios + equilibrio; MAPE ≤ 25 % cuando haya datos reales.</li>
          </ul>
        </div>

        <RouterLink to="/" class="flex items-center justify-between p-5 transition hover:bg-[#00d2ff]/08">
          <span>
            <span class="block text-sm font-bold uppercase italic">Acerca del proyecto</span>
            <span class="text-xs text-mute">Start Point · ITM · FPiT 2026</span>
          </span>
          <span aria-hidden="true" class="text-[#00d2ff]">→</span>
        </RouterLink>
      </div>

      <button type="button" class="btn-ghost mt-5 w-full !border-[#e6283a]/40 !text-[#ff8a7a]" @click="signOut">
        Cerrar sesión
      </button>
    </div>
  </div>
</template>

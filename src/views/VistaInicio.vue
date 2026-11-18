<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import ContadorAnimado from "@/components/ContadorAnimado.vue";
import LogoMarca from "@/components/LogoMarca.vue";
import P3Atmosphere from "@/components/P3Atmosphere.vue";
import { project } from "@/data/project";
import { categories } from "@/data/zones";
import { rankZonesForCategory } from "@/lib/ivc";

const section = ref("inicio");
const heroGiro = ref("taquerias");
const heroQuick = categories.filter((c) => ["taquerias", "cafeterias", "mariscos", "papelerias"].includes(c.id));
const heroTop = computed(() => rankZonesForCategory(heroGiro.value)[0]);

const px = ref(0);
const py = ref(0);

const nav = [
  { id: "inicio", label: "Inicio", hint: "Presentación" },
  { id: "problema", label: "Problema", hint: "Por qué importa" },
  { id: "sistema", label: "Cómo funciona", hint: "El flujo" },
  { id: "salida", label: "Resultados", hint: "Qué recibes" },
  { id: "entrar", label: "Entrar", hint: "Abrir la app", to: "/acceso" },
];

const stats = [
  { value: "52", decimals: 0, suffix: "%", text: "negocios nuevos cierran antes de dos años en México.", source: "INEGI" },
  { value: "7.5", decimals: 1, suffix: " años", text: "esperanza de un negocio nuevo en la ZM de Morelia.", source: "Barboza Lara, 2019" },
  { value: "400", decimals: 0, suffix: " m", text: "radio típico de área de influencia peatonal.", source: "Protocolo ITM" },
];

const stages = [
  { title: "Marca el área", text: "Mapa de Morelia con tránsito peatonal y vehicular por franja horaria." },
  { title: "Describe el concepto", text: "Negocios parecidos, reseñas y huecos de calidad en el radio elegido." },
  { title: "Recibe IVC + ventas", text: "Índice 0–100, razones claras y escenarios Huff etiquetados como estimación." },
];

const sheets = [
  { id: "ivc", label: "Índice IVC", blurb: "Score ponderado de tránsito, demanda, competencia y calidad." },
  { id: "transito", label: "Tránsito", blurb: "Corredores peatonales y vehiculares por momento del día." },
  { id: "ventas", label: "Ventas", blurb: "Huff + escenarios + punto de equilibrio (hipotético)." },
];
const sheet = ref("ivc");

const dateHud = computed(() =>
  new Date().toLocaleDateString("es-MX", { weekday: "short", day: "2-digit", month: "short" }).toUpperCase(),
);

function onMove(e) {
  const x = (e.clientX / window.innerWidth - 0.5) * 2;
  const y = (e.clientY / window.innerHeight - 0.5) * 2;
  px.value = x * 12;
  py.value = y * 8;
}

onMounted(() => window.addEventListener("pointermove", onMove, { passive: true }));
onUnmounted(() => window.removeEventListener("pointermove", onMove));
</script>

<template>
  <div class="env-p3r landing-p3 relative min-h-[100svh] overflow-x-hidden">
    <P3Atmosphere :count="22" />
    <span class="p3-slash" aria-hidden="true" />

    <p class="p3-date pointer-events-none absolute top-4 right-5 z-30 md:top-5 md:right-8">
      {{ dateHud }} · EN LÍNEA
    </p>

    <div class="relative z-10 grid min-h-[100svh] lg:grid-cols-[14rem_minmax(0,1fr)_minmax(22rem,26rem)]">
      <!-- Nav asimétrica -->
      <aside class="p3-nav relative z-20 flex flex-col gap-6 px-3 py-6 md:px-4 md:py-8">
        <RouterLink to="/" class="px-1" aria-label="GeoNegocio">
          <LogoMarca compact />
        </RouterLink>
        <nav class="flex flex-1 flex-col gap-1" aria-label="Secciones">
          <template v-for="item in nav" :key="item.id">
            <RouterLink
              v-if="item.to"
              :to="item.to"
              class="p3-nav-link flex flex-col items-start px-2 py-2.5 text-left"
            >
              <span class="text-[clamp(1.15rem,1.8vw,1.55rem)] leading-none">{{ item.label }}</span>
              <span class="mt-0.5 text-[0.55rem] font-bold tracking-[0.14em] text-[#00d2ff]/50 not-italic">{{ item.hint }}</span>
            </RouterLink>
            <button
              v-else
              type="button"
              class="p3-nav-link flex flex-col items-start px-2 py-2.5 text-left"
              :class="{ 'is-active': section === item.id }"
              @click="section = item.id"
            >
              <span class="text-[clamp(1.15rem,1.8vw,1.55rem)] leading-none">{{ item.label }}</span>
              <span class="mt-0.5 text-[0.55rem] font-bold tracking-[0.14em] text-[#00d2ff]/50 not-italic">{{ item.hint }}</span>
            </button>
          </template>
        </nav>
        <p class="px-2 text-[10px] tracking-[0.16em] text-[#00d2ff]/45 uppercase">{{ project.team }}</p>
      </aside>

      <!-- Centro: marca + silueta -->
      <section class="relative flex min-h-[48svh] flex-col justify-center px-5 py-12 md:px-10 lg:min-h-0 lg:py-16">
        <div
          class="silhouette pointer-events-none absolute inset-x-[6%] top-[6%] bottom-[8%] opacity-45 lg:inset-x-[10%]"
          :style="{ transform: `translate3d(${px}px, ${py}px, 0)` }"
          aria-hidden="true"
        />
        <h1 class="p3-display relative max-w-[14ch] text-[clamp(2.8rem,7.5vw,5.75rem)] text-white">
          Geo<span class="text-[#00d2ff]">Negocio</span>
        </h1>
        <p class="relative mt-4 max-w-[42ch] text-[15px] leading-relaxed text-[#a8c8e0] md:text-base">
          El lugar correcto antes de firmar el local. Tránsito, competencia y reseñas en Morelia → IVC 0–100.
        </p>
        <div class="relative mt-8 flex flex-wrap gap-3">
          <RouterLink to="/acceso" class="btn-primary !px-7 !py-3.5 text-sm">Abrir el mapa</RouterLink>
          <button type="button" class="btn-ghost !px-5 !py-3 text-xs" @click="section = 'sistema'">Ver sistema</button>
        </div>
      </section>

      <!-- Panel dinámico derecho -->
      <aside class="relative flex items-center px-4 pb-10 pt-2 md:px-6 lg:pr-8 lg:pl-2">
        <Transition name="p3-sweep" mode="out-in">
          <!-- INICIO -->
          <div v-if="section === 'inicio'" key="inicio" class="p3-panel p-5 sm:p-6">
            <p class="p3-hint">Control en vivo</p>
            <h2 class="mt-2 text-2xl text-white">¿Qué quieres abrir?</h2>
            <div class="mt-4 flex flex-wrap gap-2">
              <button
                v-for="c in heroQuick"
                :key="c.id"
                type="button"
                class="chip !px-3 !py-1.5"
                :class="{ 'chip-active': heroGiro === c.id }"
                @click="heroGiro = c.id"
              >
                {{ c.label }}
              </button>
            </div>
            <div class="mt-6 flex items-end justify-between gap-4 border-t border-[#00d2ff]/20 pt-5">
              <div>
                <p class="text-[11px] tracking-wide text-[#6a8aaa] uppercase">Mejor zona</p>
                <p class="mt-1 text-xl font-bold italic uppercase">{{ heroTop.zone.short }}</p>
                <p class="mt-1 text-sm text-[#00d2ff]">{{ heroTop.level.label }}</p>
              </div>
              <p class="p3-display text-[4.5rem] leading-none text-white tabular-nums">{{ heroTop.score }}</p>
            </div>
            <p class="mt-4 text-xs leading-relaxed text-[#a8c8e0]">
              Tránsito {{ Math.round(heroTop.zone.traffic * 100) }} ·
              {{ heroTop.zone.stats[heroGiro].competitors }} competidores ·
              demanda {{ Math.round(heroTop.factors.demand * 100) }}
            </p>
          </div>

          <!-- PROBLEMA -->
          <div v-else-if="section === 'problema'" key="problema" class="p3-panel space-y-6 p-5 sm:p-6">
            <p class="p3-hint">Contexto</p>
            <h2 class="text-2xl text-white">Abrir a ciegas sale caro</h2>
            <ul class="space-y-5">
              <li v-for="(s, i) in stats" :key="i" class="border-b border-[#00d2ff]/15 pb-4 last:border-0">
                <p class="p3-display text-[2.75rem] leading-none text-[#00d2ff] tabular-nums">
                  <ContadorAnimado :value="Number(s.value)" :decimals="s.decimals" :suffix="s.suffix" />
                </p>
                <p class="mt-2 text-sm leading-relaxed text-[#a8c8e0]">{{ s.text }}</p>
                <p class="mt-1 text-[11px] text-[#6a8aaa]">{{ s.source }}</p>
              </li>
            </ul>
          </div>

          <!-- SISTEMA -->
          <div v-else-if="section === 'sistema'" key="sistema" class="p3-panel p-5 sm:p-6">
            <p class="p3-hint">Flujo Lugar</p>
            <h2 class="text-2xl text-white">Cómo opera</h2>
            <ol class="mt-5 space-y-5">
              <li v-for="(st, i) in stages" :key="st.title" class="grid grid-cols-[2.5rem_1fr] gap-3">
                <span class="p3-display text-2xl text-[#00d2ff]">0{{ i + 1 }}</span>
                <div>
                  <h3 class="text-sm font-bold uppercase italic">{{ st.title }}</h3>
                  <p class="mt-1 text-sm leading-relaxed text-[#a8c8e0]">{{ st.text }}</p>
                </div>
              </li>
            </ol>
          </div>

          <!-- SALIDAS -->
          <div v-else key="salida" class="p3-panel p-5 sm:p-6">
            <p class="p3-hint">Salidas del producto</p>
            <div class="mt-2 flex flex-wrap gap-2">
              <button
                v-for="s in sheets"
                :key="s.id"
                type="button"
                class="chip !px-3 !py-1.5"
                :class="{ 'chip-active': sheet === s.id }"
                @click="sheet = s.id"
              >
                {{ s.label }}
              </button>
            </div>
            <Transition name="p3-sweep" mode="out-in">
              <div :key="sheet" class="mt-5">
                <h2 class="text-xl text-white">{{ sheets.find((s) => s.id === sheet)?.label }}</h2>
                <p class="mt-2 text-sm leading-relaxed text-[#a8c8e0]">{{ sheets.find((s) => s.id === sheet)?.blurb }}</p>
                <dl v-if="sheet === 'ventas'" class="mt-5 space-y-3 text-sm tabular-nums">
                  <div class="flex justify-between border-b border-[#00d2ff]/15 pb-2"><dt class="text-[#6a8aaa]">Pesimista</dt><dd>$42,800</dd></div>
                  <div class="flex justify-between border-b border-[#00d2ff]/15 pb-2"><dt class="text-[#6a8aaa]">Base</dt><dd class="text-[#00d2ff] font-bold">$68,400</dd></div>
                  <div class="flex justify-between"><dt class="text-[#6a8aaa]">Equilibrio</dt><dd>$43,000</dd></div>
                </dl>
                <p v-else-if="sheet === 'ivc'" class="p3-display mt-6 text-6xl text-[#00d2ff]">{{ heroTop.score }}</p>
                <div v-else class="mt-6 h-2 bg-[#051630]">
                  <div class="h-full w-3/4 bg-gradient-to-r from-[#1e90ff] to-[#00d2ff]" />
                </div>
              </div>
            </Transition>
            <RouterLink to="/acceso" class="btn-primary mt-6 inline-flex !px-6 !py-3 text-xs">Probar en la app</RouterLink>
          </div>
        </Transition>

        <p class="mt-4 text-[11px] leading-relaxed text-[#6a8aaa]">
          {{ project.event }} · {{ project.institution.split("·")[1]?.trim() || "ITM" }}
        </p>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.landing-p3 {
  color: #fff;
}

.silhouette {
  background:
    linear-gradient(160deg, rgb(0 210 255 / 0.12), transparent 55%),
    radial-gradient(ellipse 45% 70% at 50% 40%, rgb(30 144 255 / 0.25), transparent 70%);
  clip-path: polygon(35% 8%, 62% 8%, 78% 28%, 72% 48%, 85% 78%, 55% 100%, 45% 100%, 18% 78%, 28% 48%, 22% 28%);
  filter: drop-shadow(0 0 40px rgb(0 210 255 / 0.25));
  transition: transform 0.45s var(--ease-p3);
  will-change: transform;
}

@media (max-width: 1023px) {
  .p3-nav {
    flex-direction: row;
    align-items: center;
    clip-path: none !important;
    overflow-x: auto;
    padding-block: 0.75rem;
  }
  .p3-nav nav {
    flex-direction: row;
    gap: 0.25rem;
  }
  .p3-nav .p3-nav-link {
    align-items: center;
  }
  .p3-nav .p3-nav-link span:last-child {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .silhouette {
    transition: none;
  }
}
</style>

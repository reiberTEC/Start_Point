<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import AnilloIvc from "@/components/AnilloIvc.vue";
import { categories } from "@/data/zones";
import { rankZonesForCategory } from "@/lib/ivc";
import { useSettings } from "@/composables/useSettings";

const { weights } = useSettings();
const food = categories.filter((c) => c.group === "comida");
const term = ref("");
const selected = ref("taquerias");
const panel = ref("ranking");

const px = ref(0);
const py = ref(0);

const filtered = computed(() => {
  const t = term.value.trim().toLowerCase();
  return t ? food.filter((c) => c.label.toLowerCase().includes(t)) : food;
});
const category = computed(() => food.find((c) => c.id === selected.value));
const ranking = computed(() => rankZonesForCategory(selected.value, weights));
const top = computed(() => ranking.value[0]);
const rest = computed(() => ranking.value.slice(1));

const sideNav = [
  { id: "ranking", label: "Ranking", hint: "Mejores zonas" },
  { id: "detalle", label: "Detalle", hint: "Zona #1" },
  { id: "comparar", label: "Comparar", hint: "Top 5" },
];

function reason(r) {
  const s = r.zone.stats[selected.value];
  if (r.gapBonus) return "Mucha demanda y poca oferta: hay un hueco en el mercado.";
  if (s.rating < 4) return "La competencia está mal calificada: puedes destacar.";
  if (r.zone.traffic >= 0.85 && s.competitors >= 15) return "Pasa muchísima gente, aunque la competencia es fuerte.";
  if (r.zone.traffic >= 0.85) return "Muy buen flujo de personas durante el día.";
  if (s.competitors >= 15) return "Zona muy competida para este giro.";
  return "Equilibrio entre demanda y competencia.";
}

function onMove(e) {
  const x = (e.clientX / window.innerWidth - 0.5) * 2;
  const y = (e.clientY / window.innerHeight - 0.5) * 2;
  px.value = x * 10;
  py.value = y * 6;
}

onMounted(() => window.addEventListener("pointermove", onMove, { passive: true }));
onUnmounted(() => window.removeEventListener("pointermove", onMove));
</script>

<template>
  <div class="app-fill overflow-hidden">
    <div class="grid h-full min-h-0 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]">
      <!-- Centro -->
      <section class="relative flex min-h-0 flex-col justify-center overflow-y-auto px-5 py-10 md:px-8 lg:py-12">
        <div
          class="silhouette pointer-events-none absolute inset-x-[8%] top-[8%] bottom-[12%] opacity-35"
          :style="{ transform: `translate3d(${px}px, ${py}px, 0)` }"
          aria-hidden="true"
        />
        <p class="p3-hint relative">Elige tu giro</p>
        <h1 class="hud-title relative mt-1 text-[clamp(1.7rem,4vw,2.75rem)] text-white">
          ¿Qué quieres <span class="text-[#00d2ff]">vender</span>?
        </h1>
        <p class="relative mt-3 max-w-[42ch] text-sm leading-relaxed text-[#a8c8e0]">
          Te mostramos las mejores zonas de Morelia para ese tipo de comida.
        </p>

        <label class="relative mt-5 block max-w-md">
          <span class="sr-only">Buscar tipo de comida</span>
          <input v-model="term" class="field" placeholder="Buscar: tacos, café, mariscos…" />
        </label>

        <div class="relative mt-4 flex flex-wrap gap-2">
          <button
            v-for="c in filtered"
            :key="c.id"
            type="button"
            class="chip"
            :class="{ 'chip-active': selected === c.id }"
            :aria-pressed="selected === c.id"
            @click="selected = c.id"
          >
            <span aria-hidden="true">{{ c.emoji }}</span>{{ c.label }}
          </button>
        </div>

        <nav class="relative mt-8 flex flex-wrap gap-2 lg:hidden" aria-label="Vistas">
          <button
            v-for="s in sideNav"
            :key="s.id"
            type="button"
            class="chip !px-3 !py-1.5"
            :class="{ 'chip-active': panel === s.id }"
            @click="panel = s.id"
          >
            {{ s.label }}
          </button>
        </nav>

        <div class="relative mt-8 hidden gap-1 lg:flex">
          <button
            v-for="s in sideNav"
            :key="s.id"
            type="button"
            class="p3-nav-link flex flex-col items-start px-2 py-2 text-left"
            :class="{ 'is-active': panel === s.id }"
            @click="panel = s.id"
          >
            <span class="text-lg leading-none">{{ s.label }}</span>
            <span class="mt-0.5 text-[0.55rem] font-bold tracking-[0.12em] text-[#00d2ff]/50 not-italic">{{ s.hint }}</span>
          </button>
        </div>

        <RouterLink to="/app/lugar" class="btn-primary relative mt-8 inline-flex w-fit !px-6 !py-3 text-xs">
          Analizar en el mapa →
        </RouterLink>
      </section>

      <!-- Panel derecho -->
      <aside class="relative flex min-h-0 items-stretch overflow-hidden px-4 pb-4 pt-12 md:px-5 lg:pt-14">
        <Transition name="p3-sweep" mode="out-in">
          <div v-if="panel === 'ranking'" :key="'r-' + selected" class="p3-panel flex w-full flex-col overflow-y-auto p-5">
            <p class="p3-hint">Mejor zona · {{ category.label }}</p>
            <div class="mt-3 flex items-center gap-4">
              <AnilloIvc :score="top.score" :size="96" :stroke="8" />
              <div class="min-w-0">
                <span
                  class="inline-block px-2 py-0.5 text-[10px] font-bold uppercase"
                  :style="{ background: `${top.level.color}1f`, color: top.level.color }"
                >
                  #1 · {{ top.level.label }}
                </span>
                <h2 class="mt-2 text-xl font-bold uppercase italic leading-tight">{{ top.zone.short }}</h2>
              </div>
            </div>
            <p class="mt-4 text-sm leading-relaxed text-[#a8c8e0]">{{ reason(top) }}</p>
            <dl class="mt-4 grid grid-cols-3 gap-1.5">
              <div class="bg-[#00d2ff]/10 px-2 py-2">
                <dt class="text-[9px] text-mute uppercase">Comp.</dt>
                <dd class="text-lg font-black italic tabular-nums">{{ top.zone.stats[selected].competitors }}</dd>
              </div>
              <div class="bg-[#00d2ff]/10 px-2 py-2">
                <dt class="text-[9px] text-mute uppercase">★</dt>
                <dd class="text-lg font-black italic tabular-nums">{{ top.zone.stats[selected].rating.toFixed(1) }}</dd>
              </div>
              <div class="bg-[#e6283a]/10 px-2 py-2">
                <dt class="text-[9px] text-mute uppercase">Flujo</dt>
                <dd class="text-lg font-black italic tabular-nums">{{ Math.round(top.zone.traffic * 100) }}</dd>
              </div>
            </dl>
            <button type="button" class="btn-ghost mt-5 w-full !py-2.5 text-xs" @click="panel = 'detalle'">
              Ver detalle →
            </button>
          </div>

          <div v-else-if="panel === 'detalle'" :key="'d-' + selected" class="p3-panel w-full overflow-y-auto p-5">
            <p class="p3-hint">Detalle zona #1</p>
            <h2 class="title mt-2 text-2xl">{{ top.zone.name ?? top.zone.short }}</h2>
            <p class="mt-3 text-sm leading-relaxed text-[#a8c8e0]">{{ reason(top) }}</p>
            <p class="mt-4 text-xs text-[#6a8aaa]">Horas pico: {{ top.zone.peakHours }}</p>
            <AnilloIvc :score="top.score" :size="120" :stroke="9" class="mx-auto mt-6" />
            <button type="button" class="btn-ghost mt-6 w-full !py-2.5 text-xs" @click="panel = 'comparar'">
              Comparar top 5 →
            </button>
          </div>

          <div v-else :key="'c-' + selected" class="p3-panel w-full overflow-y-auto p-5">
            <p class="p3-hint">Top 5 zonas</p>
            <ul class="mt-3 space-y-3">
              <li
                v-for="(r, i) in ranking.slice(0, 5)"
                :key="r.zone.id"
                class="flex items-center gap-3 border-b border-[#00d2ff]/12 pb-3 last:border-0"
              >
                <span class="text-[10px] font-bold text-mute">#{{ i + 1 }}</span>
                <span class="min-w-0 flex-1 truncate text-sm font-bold uppercase italic">{{ r.zone.short }}</span>
                <AnilloIvc :score="r.score" :size="44" :stroke="4" />
              </li>
            </ul>
          </div>
        </Transition>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.silhouette {
  background:
    linear-gradient(160deg, rgb(0 210 255 / 0.1), transparent 55%),
    radial-gradient(ellipse 45% 70% at 50% 40%, rgb(30 144 255 / 0.22), transparent 70%);
  clip-path: polygon(35% 8%, 62% 8%, 78% 28%, 72% 48%, 85% 78%, 55% 100%, 45% 100%, 18% 78%, 28% 48%, 22% 28%);
  filter: drop-shadow(0 0 36px rgb(0 210 255 / 0.2));
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}
@media (prefers-reduced-motion: reduce) {
  .silhouette {
    transition: none;
  }
}
</style>

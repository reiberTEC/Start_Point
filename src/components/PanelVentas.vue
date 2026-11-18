<script setup>
import ContadorAnimado from "@/components/ContadorAnimado.vue";

defineProps({
  sales: { type: Object, required: true },
});

function mxn(n) {
  return n.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
}
</script>

<template>
  <article class="card p-7">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 class="text-lg font-semibold">Potencial de ventas</h3>
        <p class="mt-1 text-sm text-mute">Clientes × conversión × frecuencia × ticket × participación (Huff)</p>
      </div>
      <span
        class="rounded-sm px-3 py-1 text-xs font-semibold"
        :class="{
          'bg-sage-soft text-sage': sales.verdict.id === 'recomendable',
          'bg-amber-soft text-amber': sales.verdict.id === 'viable',
          'bg-sand text-ink': sales.verdict.id === 'no',
        }"
      >
        {{ sales.verdict.label }}
      </span>
    </div>

    <p class="mt-3 text-sm text-ink-soft dark:text-sand/80">{{ sales.verdict.hint }}</p>

    <dl class="mt-6 grid gap-3 sm:grid-cols-3">
      <div class="rounded-sm bg-sand/70 p-4 dark:bg-white/5">
        <dt class="text-xs text-mute">Pesimista / mes</dt>
        <dd class="mt-1 font-sans text-xl font-bold tabular-nums">{{ mxn(sales.scenarios.pesimista) }}</dd>
      </div>
      <div class="rounded-sm bg-sage-soft/60 p-4 dark:bg-white/5">
        <dt class="text-xs text-mute">Base / mes</dt>
        <dd class="mt-1 font-sans text-2xl font-bold text-sage tabular-nums">
          <ContadorAnimado :value="sales.scenarios.base" :duration="700" prefix="$" />
        </dd>
      </div>
      <div class="rounded-sm bg-sand/70 p-4 dark:bg-white/5">
        <dt class="text-xs text-mute">Optimista / mes</dt>
        <dd class="mt-1 font-sans text-xl font-bold tabular-nums">{{ mxn(sales.scenarios.optimista) }}</dd>
      </div>
    </dl>

    <div class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
      <p><span class="text-mute">Equilibrio:</span> <strong class="tabular-nums">{{ mxn(sales.breakEven) }}</strong>/mes</p>
      <p><span class="text-mute">Clientes/día:</span> <strong class="tabular-nums">{{ sales.clientsDaily }}</strong></p>
      <p><span class="text-mute">Participación Huff:</span> <strong class="tabular-nums">{{ sales.share }} %</strong></p>
      <p><span class="text-mute">Ticket:</span> <strong class="tabular-nums">{{ mxn(sales.ticket) }}</strong></p>
    </div>

    <p class="mt-5 text-[12px] leading-relaxed text-mute">{{ sales.disclaimer }}</p>
  </article>
</template>

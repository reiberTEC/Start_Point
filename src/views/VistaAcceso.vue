<script setup>
import { computed, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import LogoMarca from "@/components/LogoMarca.vue";
import PortadaVisual from "@/components/PortadaVisual.vue";
import P3Atmosphere from "@/components/P3Atmosphere.vue";

const router = useRouter();
const route = useRoute();
const { login } = useAuth();

const mode = ref("login");
const form = reactive({ name: "", email: "", password: "" });
const error = ref("");
const sent = ref(false);

const titles = {
  login: { h: "Hola de nuevo", p: "Entra para ver las oportunidades de tu zona." },
  register: { h: "Crea tu cuenta", p: "Gratis para emprendedores de Morelia." },
  recover: { h: "Recupera acceso", p: "Te enviaremos un enlace a tu correo." },
};
const title = computed(() => titles[mode.value]);

const dateHud = computed(() =>
  new Date().toLocaleDateString("es-MX", { weekday: "short", day: "2-digit", month: "short" }).toUpperCase(),
);

function submit() {
  error.value = "";
  if (!/^\S+@\S+\.\S+$/.test(form.email)) {
    error.value = "Escribe un correo válido.";
    return;
  }
  if (mode.value === "recover") {
    sent.value = true;
    return;
  }
  if (form.password.length < 6) {
    error.value = "La contraseña debe tener al menos 6 caracteres.";
    return;
  }
  login({ name: form.name, email: form.email });
  router.push(route.query.next || { name: "place" });
}

function switchTo(m) {
  mode.value = m;
  error.value = "";
  sent.value = false;
}
</script>

<template>
  <main class="env-p3r login-screen relative grid h-[100svh] max-h-[100svh] overflow-hidden lg:grid-cols-2">
    <P3Atmosphere :count="12" />
    <span class="p3-slash" aria-hidden="true" />

    <p class="p3-date pointer-events-none absolute top-3 right-4 z-30">{{ dateHud }} · ACCESO</p>

    <!-- Formulario -->
    <section class="relative z-10 flex h-full min-h-0 flex-col justify-between px-5 py-5 sm:px-10 sm:py-6">
      <RouterLink to="/" class="self-start" aria-label="GeoNegocio">
        <LogoMarca />
      </RouterLink>

      <div class="mx-auto w-full max-w-sm">
        <Transition name="p3-sweep" mode="out-in">
          <div :key="mode">
            <h1 class="p3-display text-[clamp(2rem,5vw,3rem)] text-white">{{ title.h }}</h1>
            <p class="mt-2 text-sm leading-relaxed text-[#a8c8e0]">{{ title.p }}</p>
          </div>
        </Transition>

        <form class="mt-6 space-y-3" novalidate @submit.prevent="submit">
          <Transition name="field">
            <label v-if="mode === 'register'" class="block">
              <span class="mb-1.5 block text-[10px] font-bold tracking-[0.14em] text-[#00d2ff] uppercase">Nombre</span>
              <input v-model="form.name" class="field !py-2.5" autocomplete="name" placeholder="¿Cómo te llamas?" />
            </label>
          </Transition>
          <label class="block">
            <span class="mb-1.5 block text-[10px] font-bold tracking-[0.14em] text-[#00d2ff] uppercase">Correo</span>
            <input v-model="form.email" type="email" class="field !py-2.5" autocomplete="email" placeholder="tu@correo.com" />
          </label>
          <Transition name="field">
            <label v-if="mode !== 'recover'" class="block">
              <span class="mb-1.5 flex justify-between text-[10px] font-bold tracking-[0.14em] text-[#00d2ff] uppercase">
                Contraseña
                <button
                  v-if="mode === 'login'"
                  type="button"
                  class="tracking-normal text-[#00d2ff] normal-case hover:underline"
                  @click="switchTo('recover')"
                >
                  ¿La olvidaste?
                </button>
              </span>
              <input
                v-model="form.password"
                type="password"
                class="field !py-2.5"
                :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
                placeholder="Mínimo 6 caracteres"
              />
            </label>
          </Transition>

          <p v-if="error" class="border border-[#e6283a]/40 bg-[#e6283a]/15 px-3 py-2 text-xs text-[#ff8a7a]" role="alert">
            {{ error }}
          </p>
          <p v-if="sent" class="border border-[#00d2ff]/35 bg-[#00d2ff]/10 px-3 py-2 text-xs text-[#00d2ff]" role="status">
            Listo. Si el correo existe, recibirás un enlace en unos minutos.
          </p>

          <button type="submit" class="btn-primary mt-1 w-full !py-3 text-sm">
            {{ mode === "login" ? "Entrar" : mode === "register" ? "Crear cuenta" : "Enviar enlace" }}
          </button>
        </form>

        <p class="mt-5 text-center text-sm text-[#a8c8e0]">
          <template v-if="mode === 'login'">
            ¿Primera vez?
            <button type="button" class="font-bold text-[#00d2ff] hover:underline" @click="switchTo('register')">
              Crea una cuenta
            </button>
          </template>
          <template v-else>
            <button type="button" class="font-bold text-[#00d2ff] hover:underline" @click="switchTo('login')">
              ← Volver a entrar
            </button>
          </template>
        </p>
      </div>

      <p class="text-[10px] tracking-wide text-[#6a8aaa] uppercase">Prototipo · auth simulada hasta backend</p>
    </section>

    <!-- Visual (como UI anterior) -->
    <aside class="relative z-10 hidden h-full min-h-0 items-center justify-center overflow-hidden px-10 lg:flex">
      <div class="w-full max-w-md">
        <div class="p3-panel overflow-hidden p-4">
          <PortadaVisual />
        </div>
        <p class="p3-display mt-6 text-center text-2xl text-white xl:text-3xl">
          Decide con <span class="text-[#00d2ff]">datos</span>, no con corazonadas.
        </p>
      </div>
    </aside>
  </main>
</template>

<style scoped>
.login-screen {
  color: #fff;
}
.field-enter-active,
.field-leave-active {
  transition:
    opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    max-height 0.35s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
}
.field-enter-from,
.field-leave-to {
  opacity: 0;
  max-height: 0;
}
.field-enter-to,
.field-leave-from {
  max-height: 100px;
}
</style>

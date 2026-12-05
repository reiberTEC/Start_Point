// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// useAuth.js lee localStorage al cargar el módulo, así que cada prueba
// reinicia los módulos y vuelve a importar el router.
const AUTH_KEY = "geonegocio:user";

async function cargarRouter() {
  vi.resetModules();
  const { default: router } = await import("../src/router.js");
  return router;
}

describe("Guard de rutas", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/");
    window.scrollTo = () => {}; // jsdom no implementa scrollTo (lo usa scrollBehavior)
  });

  it("INT-03 sin sesión /app/lugar redirige a /acceso", async () => {
    const router = await cargarRouter();
    await router.push("/app/lugar");
    await router.isReady();
    expect(router.currentRoute.value.path).toBe("/acceso");
    expect(router.currentRoute.value.query.next).toBe("/app/lugar");
  });

  it("INT-03b con sesión /app/lugar sí entra", async () => {
    localStorage.setItem(AUTH_KEY, JSON.stringify({ name: "Ana", email: "ana@test.mx" }));
    const router = await cargarRouter();
    await router.push("/app/lugar");
    expect(router.currentRoute.value.path).toBe("/app/lugar");
  });

  it("DEF-03 localStorage mal formado no rompe la app ni deja pasar", async () => {
    localStorage.setItem(AUTH_KEY, "{no es json");
    const router = await cargarRouter();
    await router.push("/app/lugar");
    expect(router.currentRoute.value.path).toBe("/acceso");
  });
});

describe("INT-04 sin claves de API", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_GOOGLE_MAPS_API_KEY", "");
    vi.stubEnv("VITE_TOMTOM_API_KEY", "");
    vi.resetModules();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("TomTom: sin clave no lanza y devuelve null", async () => {
    const tomtom = await import("../src/lib/tomtom.js");
    expect(tomtom.hasTomTomKey).toBe(false);
    expect(tomtom.tomtomFlowTilesUrl).toBeNull();
    await expect(tomtom.fetchFlowSegment([19.7027, -101.1923])).resolves.toBeNull();
  });

  it("Google: sin clave la búsqueda cae a datos de demostración", async () => {
    const google = await import("../src/lib/google.js");
    const places = await import("../src/lib/places.js");
    expect(google.hasGoogleKey).toBe(false);
    const r = await places.findSimilarBusinesses({
      concept: "cafetería",
      center: [19.7027, -101.1923],
      radius: 400,
    });
    expect(r.source).toBe("demo");
    expect(Array.isArray(r.places)).toBe(true);
    expect(r.places.length).toBeGreaterThan(0);
  });
});

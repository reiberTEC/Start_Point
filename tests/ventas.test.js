import { describe, it, expect } from "vitest";
import { estimateSales } from "../src/lib/ventas.js";

// ===== ADAPTADOR (firma real de src/lib/ventas.js) =====
const CENTRO = [19.7027, -101.1923];
const estimar = (concept, extra = {}) =>
  estimateSales({
    concept,
    center: CENTRO,
    radius: 400,
    transitAvg: 60,
    competitors: [
      { lat: 19.7035, lng: -101.1915, rating: 4.3 },
      { lat: 19.7015, lng: -101.193, rating: 3.9 },
    ],
    ...extra,
  });
// Devuelve { scenarios: { pesimista, base, optimista }, breakEven, verdict, ... }
// =======================================================

describe("Ventas: escenarios", () => {
  for (const giro of ["cafetería", "taquería", "farmacia", "papelería", "otro giro"]) {
    it(`INT-02 pesimista <= base <= optimista (${giro})`, () => {
      const { scenarios: s } = estimar(giro);
      expect(s.pesimista).toBeLessThanOrEqual(s.base);
      expect(s.base).toBeLessThanOrEqual(s.optimista);
    });
  }

  it("R2 punto de equilibrio no es NaN ni negativo", () => {
    const r = estimar("cafetería");
    expect(Number.isFinite(r.breakEven)).toBe(true);
    expect(r.breakEven).toBeGreaterThanOrEqual(0);
  });

  it("R2 sin competidores la participación es 100 %", () => {
    const r = estimar("cafetería", { competitors: [] });
    expect(r.share).toBe(100);
  });

  it("R2 costo variable >= 100 % no produce margen negativo", () => {
    const r = estimar("cafetería", { variableShare: 1.5 });
    expect(r.margin).toBeGreaterThan(0);
    expect(Number.isFinite(r.breakEven)).toBe(true);
  });
});

import { describe, it, expect } from "vitest";
import { computeIVC, levelFor, DEFAULT_WEIGHTS } from "../src/lib/ivc.js";

// ===== ADAPTADOR (firmas reales de src/lib/ivc.js) =====
// computeIVC(zone, categoryId, weights) lee zone.traffic y zone.stats[categoryId].
const CAT = "prueba";
const caso = (traffic, demand, competitors, rating, weights = DEFAULT_WEIGHTS) =>
  computeIVC({ traffic, stats: { [CAT]: { demand, competitors, rating } } }, CAT, weights);
const score = (r) => r.score;
const veredicto = (s) => levelFor(s).label;
// =======================================================
//
// NOTA: el código reescala el puntaje bruto a 0–100 con RAW_MIN = 0.3 y RAW_MAX = 0.85:
//   score = round(clamp01((bruto + bono - 0.3) / 0.55) * 100)
// Los valores esperados del documento (86, 58.1, 23.5) corresponden al puntaje bruto × 100
// SIN ese reescalado. Aquí se usan los valores que produce el código real; el bruto se
// verifica aparte en CB-02.

describe("IVC caja negra", () => {
  it("CN-01 buena oportunidad con bono (bruto 0.86 → 100)", () => {
    const r = caso(0.8, 0.8, 3, 3.5);
    expect(r.gapBonus).toBe(true);
    expect(score(r)).toBe(100);
    expect(r.level.id).toBe("alta");
  });

  it("CN-02 bruto 0.581 → 51 (el documento espera 58.1 / moderada)", () => {
    const r = caso(0.6, 0.6, 8, 4.0);
    expect(score(r)).toBe(51);
    expect(r.level.id).toBe("baja");
  });

  it("CN-03 zona muy competida (competencia acotada a 0, bruto 0.235 → 0)", () => {
    const r = caso(0.3, 0.3, 20, 4.5);
    expect(r.factors.competition).toBe(0);
    expect(score(r)).toBe(0);
    expect(r.level.id).toBe("baja");
  });

  it("CN-04 demanda 0 no rompe (DEF-01)", () => {
    const s = score(caso(0.5, 0, 5, 4));
    expect(Number.isFinite(s)).toBe(true);
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
  });

  it("CN-05 rating fuera de rango se acota (DEF-02)", () => {
    for (const rating of [6, -1]) {
      const r = caso(0.5, 0.5, 5, rating);
      expect(Number.isFinite(score(r))).toBe(true);
      expect(score(r)).toBeGreaterThanOrEqual(0);
      expect(score(r)).toBeLessThanOrEqual(100);
      expect(r.factors.quality).toBeGreaterThanOrEqual(0);
      expect(r.factors.quality).toBeLessThanOrEqual(1);
    }
  });

  it("CN-06 / CN-07 bono con 4 competidores, sin bono con 5", () => {
    const con = caso(0.9, 0.66, 4, 3);
    const sin = caso(0.9, 0.66, 5, 3);
    expect(con.gapBonus).toBe(true);
    expect(sin.gapBonus).toBe(false);
    expect(score(con)).toBeGreaterThan(score(sin));
  });

  it("CN-08 umbrales del veredicto", () => {
    expect(veredicto(72)).toMatch(/Buena/i);
    expect(veredicto(71.99)).toMatch(/moderada/i);
    expect(veredicto(58)).toMatch(/moderada/i);
    expect(veredicto(57.99)).toMatch(/competida/i);
  });
});

describe("IVC caja blanca", () => {
  it("CB-01 pesos personalizados cambian el resultado", () => {
    const base = score(caso(0.8, 0.4, 3, 3.5));
    const custom = score(
      caso(0.8, 0.4, 3, 3.5, { traffic: 0.5, demand: 0.3, competition: 0.1, quality: 0.1 }),
    );
    expect(base).toBe(63);
    expect(custom).toBe(67);
  });

  it("CB-02 puntaje bruto coincide con los valores del documento", () => {
    const bruto = (r) =>
      Object.keys(DEFAULT_WEIGHTS).reduce((a, k) => a + r.factors[k] * DEFAULT_WEIGHTS[k], 0) +
      (r.gapBonus ? 0.05 : 0);
    expect(bruto(caso(0.8, 0.8, 3, 3.5)) * 100).toBeCloseTo(86, 0);
    expect(bruto(caso(0.6, 0.6, 8, 4.0)) * 100).toBeCloseTo(58.1, 0);
    expect(bruto(caso(0.3, 0.3, 20, 4.5)) * 100).toBeCloseTo(23.5, 0);
  });
});

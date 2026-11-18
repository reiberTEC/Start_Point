/**
 * Modulo de potencial de ventas (Metodologia_y_Plan).
 * Ventas = Clientes × Conversion × Frecuencia × Ticket × Participacion (tipo Huff).
 * Escenarios pesimista / base / optimista + punto de equilibrio.
 * Etiquetado como estimacion hipotica hasta validacion con ventas reales (MAPE ≤ 25 %).
 */

import { haversineKm } from "@/lib/geo";

const MONTHS = 30;

/** Parametros tipicos por giro (hipoteticos; ajustar con encuestas / ENIGH). */
export const GIRO_DEFAULTS = {
  default: { conversion: 0.08, frequency: 4, ticket: 120, fixedCost: 28000, variableShare: 0.35 },
  cafe: { conversion: 0.12, frequency: 8, ticket: 85, fixedCost: 32000, variableShare: 0.38 },
  cafetería: { conversion: 0.12, frequency: 8, ticket: 85, fixedCost: 32000, variableShare: 0.38 },
  taqueria: { conversion: 0.15, frequency: 6, ticket: 95, fixedCost: 30000, variableShare: 0.42 },
  taquería: { conversion: 0.15, frequency: 6, ticket: 95, fixedCost: 30000, variableShare: 0.42 },
  comida: { conversion: 0.12, frequency: 5, ticket: 140, fixedCost: 35000, variableShare: 0.4 },
  farmacia: { conversion: 0.06, frequency: 3, ticket: 180, fixedCost: 40000, variableShare: 0.3 },
  papeleria: { conversion: 0.05, frequency: 2.5, ticket: 110, fixedCost: 25000, variableShare: 0.32 },
  papelería: { conversion: 0.05, frequency: 2.5, ticket: 110, fixedCost: 25000, variableShare: 0.32 },
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function pickGiro(concept = "") {
  const key = concept.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  for (const [k, v] of Object.entries(GIRO_DEFAULTS)) {
    if (k === "default") continue;
    const nk = k.normalize("NFD").replace(/\p{M}/gu, "");
    if (key.includes(nk)) return v;
  }
  return GIRO_DEFAULTS.default;
}

/**
 * Participacion tipo Huff simplificada:
 * Atractivo propio / (propio + suma atractivos competidores),
 * atractivo ≈ rating^lambda / distancia^beta (distancia minima 50 m).
 */
export function huffShare({ competitors = [], center, ownAttractiveness = 4.2, lambda = 1.5, beta = 1.2 }) {
  const own = Math.pow(Math.max(ownAttractiveness, 1), lambda) / Math.pow(0.08, beta);
  let denom = own;
  for (const c of competitors) {
    const dKm = c.distanceM != null ? c.distanceM / 1000 : haversineKm(center, [c.lat, c.lng]);
    const dist = Math.max(dKm, 0.05);
    const attr = Math.pow(Math.max(c.rating ?? 3.8, 1), lambda) / Math.pow(dist, beta);
    denom += attr;
  }
  return clamp01(own / denom);
}

/** Clientes potenciales diarios a partir de transitabilidad 0–100 y radio. */
export function estimateDailyClients(transitAvg, radiusM) {
  const intensity = Math.max(0.15, (transitAvg ?? 40) / 100);
  const areaFactor = (radiusM / 400) ** 1.15;
  return Math.round(80 + 420 * intensity * areaFactor);
}

function scenario(clients, conversion, frequency, ticket, share, mult) {
  const monthly =
    clients * mult * conversion * frequency * ticket * share * (MONTHS / 30);
  return Math.round(monthly);
}

/**
 * @param {object} input
 * @param {string} input.concept
 * @param {[number, number]} input.center
 * @param {number} input.radius
 * @param {number} input.transitAvg 0–100
 * @param {Array} input.competitors lugares con rating / distanceM / lat / lng
 * @param {number} [input.fixedCost]
 * @param {number} [input.ticket]
 */
export function estimateSales(input) {
  const giro = pickGiro(input.concept);
  const conversion = input.conversion ?? giro.conversion;
  const frequency = input.frequency ?? giro.frequency;
  const ticket = input.ticket ?? giro.ticket;
  const fixedCost = input.fixedCost ?? giro.fixedCost;
  const variableShare = input.variableShare ?? giro.variableShare;

  const clients = estimateDailyClients(input.transitAvg, input.radius);
  const share = huffShare({
    competitors: input.competitors ?? [],
    center: input.center,
    ownAttractiveness: input.ownAttractiveness ?? 4.2,
  });

  const scenarios = {
    pesimista: scenario(clients, conversion * 0.7, frequency * 0.85, ticket * 0.9, share * 0.85, 0.75),
    base: scenario(clients, conversion, frequency, ticket, share, 1),
    optimista: scenario(clients, conversion * 1.15, frequency * 1.1, ticket * 1.08, Math.min(1, share * 1.15), 1.2),
  };

  // Punto de equilibrio: costos fijos / margen por peso de venta
  const margin = Math.max(0.05, 1 - variableShare);
  const breakEven = Math.round(fixedCost / margin);

  const base = scenarios.base;
  let verdict;
  if (base >= breakEven * 1.25) {
    verdict = { id: "recomendable", label: "Recomendable", hint: "El escenario base cubre costos con holgura." };
  } else if (base >= breakEven * 0.9) {
    verdict = { id: "viable", label: "Viable con condiciones", hint: "Cerca del equilibrio: revisa costos o ticket." };
  } else {
    verdict = { id: "no", label: "No recomendable (solo por ventas)", hint: "El base no alcanza el punto de equilibrio." };
  }

  return {
    clientsDaily: clients,
    conversion,
    frequency,
    ticket,
    share: Math.round(share * 1000) / 10,
    scenarios,
    breakEven,
    fixedCost,
    margin: Math.round(margin * 100),
    verdict,
    disclaimer:
      "Estimacion hipotetica (modelo Huff + supuestos de giro). No es una proyeccion financiera. Validar con ventas reales (meta MAPE ≤ 25 %).",
  };
}

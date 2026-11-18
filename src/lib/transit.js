// Transitabilidad estimada a partir de OpenStreetMap:
//  - peatonal: densidad de comercios, servicios, paradas y calles peatonales
//  - vehicular: longitud de avenidas ponderada por jerarquía vial
// Cada tipo de lugar tiene un ritmo distinto a lo largo del día.

export const periods = [
  { id: "manana", label: "Mañana", hours: "7–11 h" },
  { id: "mediodia", label: "Mediodía", hours: "12–16 h" },
  { id: "tarde", label: "Tarde", hours: "17–21 h" },
  { id: "noche", label: "Noche", hours: "21–24 h" },
];

const RHYTHM = {
  food: { manana: 0.45, mediodia: 1, tarde: 1, noche: 0.75 },
  shop: { manana: 0.7, mediodia: 1, tarde: 0.85, noche: 0.25 },
  work: { manana: 1, mediodia: 0.8, tarde: 0.45, noche: 0.1 },
  transport: { manana: 1, mediodia: 0.75, tarde: 1, noche: 0.35 },
  leisure: { manana: 0.5, mediodia: 0.9, tarde: 1, noche: 0.6 },
  foot: { manana: 0.6, mediodia: 1, tarde: 0.95, noche: 0.5 },
  road: { manana: 1, mediodia: 0.75, tarde: 1, noche: 0.4 },
};

const POI_WEIGHT = { food: 1, shop: 1, work: 1.2, transport: 1.5, leisure: 1.2 };
const GROUPS = Object.keys(POI_WEIGHT);

// Referencias de saturación: un valor bruto igual a REF da un índice de ~63.
const REF_PED = 100;
const REF_VEH = 3.5;
const FOOT_FACTOR = 25;

export const poiGroups = {
  food: { label: "Comida y bebida", color: "#d4523e" },
  shop: { label: "Tiendas", color: "#c48a1a" },
  work: { label: "Escuelas, oficinas y salud", color: "#2f8f78" },
  transport: { label: "Paradas de transporte", color: "#256f82" },
  leisure: { label: "Cultura y turismo", color: "#5b4d9a" },
};

/** @deprecated El peatonal ya no usa heat; se mantiene por si algo externo lo importa. */
export function pedestrianHeat(data, period) {
  return data.pois.map((p) => [
    p.lat,
    p.lng,
    POI_WEIGHT[p.group] * Math.min(p.weight ?? 1, 2.5) * RHYTHM[p.group][period],
  ]);
}

/** Nodos de actividad peatonal (puntos discretos, no manchas). */
export function pedestrianNodes(data, period) {
  return data.pois
    .filter((p) => p.group === "food" || p.group === "shop" || p.group === "transport" || p.group === "leisure")
    .map((p) => ({
      lat: p.lat,
      lng: p.lng,
      intensity: Math.min(
        1.2,
        POI_WEIGHT[p.group] * Math.min(p.weight ?? 1, 2.2) * RHYTHM[p.group][period] * 0.55,
      ),
    }))
    .filter((n) => n.intensity >= 0.2);
}

/** @deprecated Prefer vehicularFlows. */
export function vehicularHeat(data, period) {
  const pts = [];
  for (const r of data.roads) {
    if (r.vehicular) pts.push([r.lat, r.lng, r.w * RHYTHM.road[period]]);
  }
  return pts;
}

function groupRoadFlows(roads, pick, rhythmKey, period) {
  const byId = new Map();
  for (const r of roads) {
    if (!pick(r)) continue;
    const intensity = Math.min(1.35, r.w * RHYTHM[rhythmKey][period] * (r.vehicular ? 1 : 0.85));
    let g = byId.get(r.id);
    if (!g) {
      g = { id: r.id, coords: [], intensity: 0 };
      byId.set(r.id, g);
    }
    g.coords.push([r.lat, r.lng]);
    if (intensity > g.intensity) g.intensity = intensity;
  }
  return [...byId.values()].filter((g) => g.coords.length >= 2);
}

/** Corredores peatonales (mismo lenguaje visual que autos: líneas sobre la calle). */
export function pedestrianFlows(data, period) {
  const byId = new Map();
  for (const r of data.roads) {
    let base = 0;
    if (!r.vehicular) base = Math.max(0.35, r.w) * 1.05;
    else if (r.w >= 0.25) base = r.w * 0.55;
    else continue;
    const intensity = Math.min(1.35, base * RHYTHM.foot[period]);
    let g = byId.get(`ped-${r.id}`);
    if (!g) {
      g = { id: `ped-${r.id}`, coords: [], intensity: 0 };
      byId.set(`ped-${r.id}`, g);
    }
    g.coords.push([r.lat, r.lng]);
    if (intensity > g.intensity) g.intensity = intensity;
  }
  return [...byId.values()].filter((g) => g.coords.length >= 2);
}

/** Corredores vehiculares alineados a la red vial. */
export function vehicularFlows(data, period) {
  return groupRoadFlows(data.roads, (r) => r.vehicular, "road", period);
}

/** Color y grosor para un corredor 0–1.35. */
export function flowStyle(intensity, kind) {
  const t = Math.max(0, Math.min(1, intensity / 1.2));
  if (kind === "veh") {
    const stops = [
      [0.15, "#9ec9d4"],
      [0.4, "#4a9aaa"],
      [0.7, "#1f6f82"],
      [1, "#0c3d4a"],
    ];
    return {
      color: ramp(stops, t),
      weight: 2.2 + t * 7,
      opacity: 0.4 + t * 0.5,
    };
  }
  const stops = [
    [0.15, "#f6b89a"],
    [0.4, "#e87a52"],
    [0.7, "#d4452a"],
    [1, "#9a2414"],
  ];
  return {
    color: ramp(stops, t),
    weight: 2.4 + t * 6.5,
    opacity: 0.45 + t * 0.48,
  };
}

function ramp(stops, t) {
  let i = 0;
  while (i < stops.length - 1 && t > stops[i + 1][0]) i++;
  if (i === stops.length - 1) return stops[i][1];
  const [t0, c0] = stops[i];
  const [t1, c1] = stops[i + 1];
  const u = (t - t0) / (t1 - t0 || 1);
  return mixHex(c0, c1, u);
}

function mixHex(a, b, u) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ar = (pa >> 16) & 255,
    ag = (pa >> 8) & 255,
    ab = pa & 255;
  const br = (pb >> 16) & 255,
    bg = (pb >> 8) & 255,
    bb = pb & 255;
  const r = Math.round(ar + (br - ar) * u);
  const g = Math.round(ag + (bg - ag) * u);
  const bl = Math.round(ab + (bb - ab) * u);
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

function distM(lat1, lng1, lat2, lng2) {
  const x = (lng2 - lng1) * Math.cos(((lat1 + lat2) * Math.PI) / 360) * 111320;
  const y = (lat2 - lat1) * 110540;
  return Math.hypot(x, y);
}

function toIndex(raw, ref) {
  return Math.round(100 * (1 - Math.exp(-raw / ref)));
}

/**
 * Transitabilidad del área en cada momento del día.
 * @returns {{ byPeriod, avg, peak, counts }}
 */
export function transitAt(data, [lat, lng], radiusM) {
  const sums = Object.fromEntries(GROUPS.map((g) => [g, 0]));
  const counts = Object.fromEntries(GROUPS.map((g) => [g, 0]));
  let footKm = 0;
  let roadKm = 0;
  let avenuesKm = 0;

  for (const p of data.pois) {
    const d = distM(lat, lng, p.lat, p.lng);
    if (d > radiusM) continue;
    sums[p.group] += (p.weight ?? 1) * (1 - 0.5 * (d / radiusM));
    counts[p.group]++;
  }
  for (const r of data.roads) {
    const d = distM(lat, lng, r.lat, r.lng);
    if (d > radiusM) continue;
    const decay = 1 - 0.5 * (d / radiusM);
    const km = r.len / 1000;
    if (r.vehicular) {
      roadKm += km * r.w * decay;
      if (r.w >= 0.45) avenuesKm += km;
    } else {
      footKm += km * r.w * decay;
    }
  }

  const areaKm2 = Math.PI * (radiusM / 1000) ** 2;
  const byPeriod = periods.map((p) => {
    const ped =
      GROUPS.reduce((a, g) => a + sums[g] * POI_WEIGHT[g] * RHYTHM[g][p.id], 0) / areaKm2 +
      (footKm * FOOT_FACTOR * RHYTHM.foot[p.id]) / areaKm2;
    const veh = (roadKm * RHYTHM.road[p.id]) / areaKm2;
    const pedestrian = toIndex(ped, REF_PED);
    const vehicular = toIndex(veh, REF_VEH);
    return { ...p, pedestrian, vehicular, combined: Math.round(0.6 * pedestrian + 0.4 * vehicular) };
  });

  const avg = (key) => Math.round(byPeriod.reduce((a, p) => a + p[key], 0) / byPeriod.length);
  return {
    byPeriod,
    avg: avg("combined"),
    pedestrianAvg: avg("pedestrian"),
    vehicularAvg: avg("vehicular"),
    peak: byPeriod.reduce((a, p) => (p.combined > a.combined ? p : a)),
    counts: {
      pois: GROUPS.reduce((a, g) => a + counts[g], 0),
      ...counts,
      avenuesKm: Math.round(avenuesKm * 10) / 10,
    },
  };
}

export function transitLabel(value) {
  if (value >= 70) return "Muy transitada";
  if (value >= 45) return "Tránsito medio";
  if (value >= 20) return "Tránsito bajo";
  return "Poco tránsito";
}

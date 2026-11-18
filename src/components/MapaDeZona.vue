<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import L from "leaflet";
import { MORELIA_CENTER, zones } from "@/data/zones";
import { tomtomFlowTilesUrl } from "@/lib/tomtom";
import { poiGroups, flowStyle } from "@/lib/transit";
import { businessFromPoi } from "@/lib/business";

const props = defineProps({
  center: { type: Array, default: null },
  radius: { type: Number, default: 400 },
  layers: { type: Object, required: true },
  pedFlows: { type: Array, default: () => [] },
  pedNodes: { type: Array, default: () => [] },
  vehFlows: { type: Array, default: () => [] },
  pois: { type: Array, default: () => [] },
  places: { type: Array, default: () => [] },
  bestSpot: { type: Object, default: null },
  selected: { type: Object, default: null },
  initialView: { type: Object, default: null },
});
const emit = defineEmits(["pick", "view", "select"]);

const el = ref(null);
let map;
let pedFlowLayer;
let pedNodeLayer;
let vehFlowLayer;
let liveLayer;
let poiLayer;
let zonesLayer;
let placesLayer;
let spotLayer;
let selectedMarker;
let areaCircle;
let centerMarker;
let radiusFrame;
let localPick = null;
let lastMoveEnd = 0;
const canvas = L.canvas({ padding: 0.3, tolerance: 6 });

/** Mostrar todos los POIs OSM de Morelia desde un zoom urbano razonable. */
const POI_MIN_ZOOM = 13;
const POI_MAX_DRAW = 8000;

function ratingColor(r) {
  if (r == null) return "#5c5852";
  if (r >= 4.5) return "#256f82";
  if (r >= 4) return "#c48a1a";
  return "#d4523e";
}

function placeIcon(p, i) {
  const color = ratingColor(p.rating);
  const inside = p.distanceM <= props.radius;
  const size = inside ? 16 : 10;
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    html: `<div class="geo-dot is-clickable" style="width:${size}px;height:${size}px;--d:${Math.min(i * 45, 900)}ms;opacity:${inside ? 1 : 0.55}">
      ${inside ? `<span class="halo" style="background:${color};opacity:.35"></span>` : ""}
      <span class="core" style="background:${color};box-shadow:0 0 0 2px #fff"></span>
    </div>`,
  });
}

const centerIcon = L.divIcon({
  className: "",
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  html: `<div class="area-pin"><svg viewBox="0 0 24 24" width="36" height="36"><path d="M12 22s-7-6.4-7-12a7 7 0 1 1 14 0c0 5.6-7 12-7 12z" fill="#256f82" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="10" r="2.6" fill="#dedad3"/></svg></div>`,
});

const spotIcon = L.divIcon({
  className: "",
  iconSize: [22, 22],
  html: `<div class="geo-dot" style="width:22px;height:22px"><span class="halo" style="background:#c48a1a;opacity:.45"></span><span class="core" style="background:#c48a1a;box-shadow:0 0 0 3px #fff"></span></div>`,
});

const selectedIcon = L.divIcon({
  className: "",
  iconSize: [40, 40],
  html: `<div class="selected-ring"><span></span></div>`,
});

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function setLayer(layer, on) {
  if (!layer || !map) return;
  if (on && !map.hasLayer(layer)) layer.addTo(map);
  if (!on && map.hasLayer(layer)) layer.remove();
}

function drawFlows(layer, flows, kind) {
  if (!layer) return;
  layer.clearLayers();
  const sorted = [...flows].sort((a, b) => a.intensity - b.intensity);
  for (const f of sorted) {
    const s = flowStyle(f.intensity, kind);
    // Halo suave debajo + trazo principal (mismo idioma que autos, sin manchas).
    L.polyline(f.coords, {
      renderer: canvas,
      color: s.color,
      weight: s.weight + 4,
      opacity: Math.min(0.28, s.opacity * 0.35),
      lineCap: "round",
      lineJoin: "round",
      interactive: false,
    }).addTo(layer);
    L.polyline(f.coords, {
      renderer: canvas,
      color: s.color,
      weight: s.weight,
      opacity: s.opacity,
      lineCap: "round",
      lineJoin: "round",
      interactive: false,
      className: kind === "ped" ? "flow-line flow-ped" : "flow-line flow-veh",
    }).addTo(layer);
  }
}

function drawPedNodes(nodes) {
  if (!pedNodeLayer) return;
  pedNodeLayer.clearLayers();
  for (const n of nodes) {
    const t = Math.max(0, Math.min(1, n.intensity));
    L.circleMarker([n.lat, n.lng], {
      renderer: canvas,
      radius: 2.2 + t * 4.5,
      weight: 1.5,
      color: "#fff",
      fillColor: t > 0.7 ? "#d4452a" : t > 0.4 ? "#e87a52" : "#f6b89a",
      fillOpacity: 0.55 + t * 0.35,
      interactive: false,
    }).addTo(pedNodeLayer);
  }
}

function animateRadius(to) {
  if (!areaCircle) return;
  cancelAnimationFrame(radiusFrame);
  const from = areaCircle.getRadius();
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 380);
    areaCircle.setRadius(from + (to - from) * (1 - Math.pow(1 - t, 3)));
    if (t < 1) radiusFrame = requestAnimationFrame(step);
  };
  radiusFrame = requestAnimationFrame(step);
}

function pickHere({ lat, lng }) {
  localPick = [lat, lng];
  emit("pick", localPick);
}

function sameCoords(a, b) {
  return Boolean(a && b) && a[0] === b[0] && a[1] === b[1];
}

function reveal(coords) {
  const visible = map.getBounds().pad(-0.12).contains(coords);
  if (!visible || map.getZoom() < 14) map.flyTo(coords, Math.max(map.getZoom(), 15), { duration: 0.85 });
}

function drawArea() {
  if (!props.center) {
    areaCircle?.remove();
    centerMarker?.remove();
    areaCircle = centerMarker = null;
    return;
  }
  if (!areaCircle) {
    areaCircle = L.circle(props.center, {
      radius: 0,
      color: "#256f82",
      weight: 2.5,
      fillColor: "#256f82",
      fillOpacity: 0.08,
      dashArray: "5 7",
      interactive: false,
    }).addTo(map);
    centerMarker = L.marker(props.center, { icon: centerIcon, draggable: true, keyboard: false, zIndexOffset: 1000 }).addTo(map);
    centerMarker.on("drag", (e) => areaCircle.setLatLng(e.target.getLatLng()));
    centerMarker.on("dragend", (e) => pickHere(e.target.getLatLng()));
  } else {
    areaCircle.setLatLng(props.center);
    centerMarker.setLatLng(props.center);
  }
  animateRadius(props.radius);
  if (!sameCoords(props.center, localPick)) reveal(props.center);
}

function drawPois() {
  poiLayer.clearLayers();
  if (!props.layers.pois) return;
  props.pois.slice(0, POI_MAX_DRAW).forEach((p) => {
    L.circleMarker([p.lat, p.lng], {
      renderer: canvas,
      radius: p.name ? 4.5 : 3,
      weight: 1.5,
      color: "#fff",
      fillColor: poiGroups[p.group].color,
      fillOpacity: p.name ? 0.95 : 0.65,
      bubblingMouseEvents: false,
    })
      .bindTooltip(escapeHtml(p.name || poiGroups[p.group].label), { direction: "top", offset: [0, -4] })
      .on("click", () => emit("select", businessFromPoi(p)))
      .addTo(poiLayer);
  });
}

function drawZones() {
  zones.forEach((z) => {
    L.circle(z.coords, {
      radius: 450,
      color: "#256f82",
      weight: 1.5,
      dashArray: "4 6",
      fillOpacity: 0.04,
      interactive: false,
    })
      .bindTooltip(z.short, { permanent: true, direction: "center", className: "zone-tip" })
      .addTo(zonesLayer);
  });
}

function drawPlaces() {
  placesLayer.clearLayers();
  props.places.forEach((p, i) => {
    const stars = p.rating != null ? `${p.rating.toFixed(1)} ★` : "Sin calificación";
    L.marker([p.lat, p.lng], { icon: placeIcon(p, i), keyboard: false, riseOnHover: true })
      .bindTooltip(`<strong>${escapeHtml(p.name)}</strong> · ${stars}`, { direction: "top", offset: [0, -8] })
      .on("click", () => emit("select", p))
      .addTo(placesLayer);
  });
}

function drawSpot() {
  spotLayer.clearLayers();
  if (!props.bestSpot) return;
  L.marker(props.bestSpot.coords, { icon: spotIcon, keyboard: false })
    .bindTooltip("Punto sugerido", { direction: "top", offset: [0, -12], permanent: true, className: "spot-tip" })
    .addTo(spotLayer);
}

function drawSelected() {
  selectedMarker?.remove();
  selectedMarker = null;
  const s = props.selected;
  if (!s || !map) return;
  selectedMarker = L.marker([s.lat, s.lng], { icon: selectedIcon, interactive: false, keyboard: false, zIndexOffset: 900 }).addTo(map);
  if (!map.getBounds().pad(-0.12).contains([s.lat, s.lng])) map.panTo([s.lat, s.lng]);
}

function applyLayers() {
  const l = props.layers;
  setLayer(pedFlowLayer, l.pedestrian);
  setLayer(pedNodeLayer, l.pedestrian);
  setLayer(vehFlowLayer, l.vehicular);
  setLayer(liveLayer, l.live);
  setLayer(poiLayer, l.pois && map.getZoom() >= POI_MIN_ZOOM);
  setLayer(zonesLayer, l.zones);
  setLayer(placesLayer, l.competitors);
  setLayer(spotLayer, l.spot);
  drawPois();
}

function emitView() {
  lastMoveEnd = Date.now();
  const b = map.getBounds();
  const c = map.getCenter();
  emit("view", {
    south: b.getSouth(),
    west: b.getWest(),
    north: b.getNorth(),
    east: b.getEast(),
    zoom: map.getZoom(),
    center: [c.lat, c.lng],
  });
}

onMounted(() => {
  const start = props.initialView ?? { center: props.center ?? MORELIA_CENTER, zoom: 15 };
  map = L.map(el.value, { center: start.center, zoom: start.zoom, scrollWheelZoom: true, zoomControl: false });
  L.control.zoom({ position: "bottomright" }).addTo(map);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    className: "geo-tiles",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  pedFlowLayer = L.layerGroup();
  pedNodeLayer = L.layerGroup();
  vehFlowLayer = L.layerGroup();
  poiLayer = L.layerGroup();
  zonesLayer = L.layerGroup();
  placesLayer = L.layerGroup();
  spotLayer = L.layerGroup();
  if (tomtomFlowTilesUrl) {
    liveLayer = L.tileLayer(tomtomFlowTilesUrl, { opacity: 0.8, zIndex: 5, attribution: "Tráfico &copy; TomTom" });
  }
  drawZones();
  drawFlows(pedFlowLayer, props.pedFlows, "ped");
  drawPedNodes(props.pedNodes);
  drawFlows(vehFlowLayer, props.vehFlows, "veh");

  map.on("click", (e) => {
    if (Date.now() - lastMoveEnd < 250) return;
    pickHere(e.latlng);
  });
  map.on("moveend", emitView);
  map.on("zoomend", () => setLayer(poiLayer, props.layers.pois && map.getZoom() >= POI_MIN_ZOOM));

  applyLayers();
  localPick = props.center;
  drawArea();
  drawPlaces();
  drawSpot();
  drawSelected();
  emitView();
});

watch(
  () => props.pedFlows,
  (v) => drawFlows(pedFlowLayer, v, "ped"),
);
watch(
  () => props.pedNodes,
  (v) => drawPedNodes(v),
);
watch(
  () => props.vehFlows,
  (v) => drawFlows(vehFlowLayer, v, "veh"),
);
watch(() => props.pois, drawPois);
watch(() => ({ ...props.layers }), applyLayers);
watch(() => props.center, drawArea);
watch(() => props.radius, () => {
  animateRadius(props.radius);
  drawPlaces();
});
watch(() => props.places, drawPlaces);
watch(() => props.bestSpot, drawSpot);
watch(() => props.selected, drawSelected);

onBeforeUnmount(() => {
  cancelAnimationFrame(radiusFrame);
  map?.remove();
  map = null;
});

defineExpose({
  focus(coords, zoom = 16) {
    map?.flyTo(coords, zoom, { duration: 0.9 });
  },
  invalidate() {
    map?.invalidateSize();
  },
});
</script>

<template>
  <div ref="el" class="isolate h-full w-full" />
</template>

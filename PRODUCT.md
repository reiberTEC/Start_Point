# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Emprendedores y microempresarios de Morelia (y zonas metropolitanas similares) que van a abrir o reubicar un negocio de comida/comercio/servicios y hoy deciden por intuicion, sin estudio de mercado profesional.

Situacion tipica: tienen un concepto (cafeteria, taqueria, papeleria…), un presupuesto limitado y necesitan elegir zona y giro con datos locales.

## Product Purpose

GeoNegocio (equipo Start Point) es un sistema de recomendacion comercial por geolocalizacion. Integra densidad de negocios, trafico peatonal-vehicular estimado y senales de demanda/calidad (reseñas) para producir un Indice de Viabilidad Comercial (IVC 0-100) y razones en lenguaje claro.

Exito del producto: el usuario marca un area, describe su idea y recibe un veredicto accionable (oportunidad / moderada / competida) mas consejos de diferenciacion; en evaluacion, SUS >= 68 y utilidad percibida >= 75 % (n = 10-15 emprendedores).

## Positioning

No es un mapa generico ni un estudio de mercado caro. Es una herramienta academica-aplicada (ITM / TecNM) que combina OpenStreetMap, Google Places y TomTom (vehicular) en un flujo Lugar: area -> concepto -> competencia -> IVC. El mecanismo diferencial es el IVC ponderado + indice de transitabilidad por franja horaria + ficha de negocios del area, calibrado a Morelia.

## Operating Context

- Protocolo ITM 2026-1-BPI-PAL-017; feria de proyectos 2026.
- Zonas de estudio: Centro Historico, Madero Oriente/Poniente, Mercado Independencia, Bucareli.
- Flujo principal en app: Mapa, Lugar, Comida (ranking por giro), Perfil/pesos.
- Documentos de apoyo: informe de investigacion y Metodologia_y_Plan (cronograma, DoD, ventas estimadas como modulo complementario).

## Capabilities and Constraints

**Confirmado en prototipo (rama front):**
- Mapa Leaflet con capas peatonal/vehicular, filtros, persistencia de vista.
- Flujo Lugar con IVC, razones, negocios OSM/Google, Street View.
- Ranking de zonas por giro (Comida).
- Landing de presentacion del proyecto.

**Pendiente / parcial:**
- Claves API Google/TomTom (sin clave: OSM + embeds + demo).
- Modulo de ventas estimadas (Huff + escenarios + punto de equilibrio) disenado en metodologia, no implementado del todo.
- Evaluacion SUS con usuarios reales.
- Backend propio: el nucleo vive en el frontend; FastAPI/PostGIS son del plan, no del MVP actual.

**Terminologia:** IVC, transitabilidad, area de influencia (~400 m), DoD (definicion de terminado).

## Brand Commitments

- Nombre: GeoNegocio / Start Point.
- Identidad visual actual (jacaranda/cantera) puede reemplazarse en rediseño; el nombre del producto se conserva.
- Voz: espanol claro para emprendedores, sin jerga tecnica cruda en UI.

## Evidence on Hand

- Datos OSM precargados de Morelia (`public/data/morelia-osm.json`).
- Zonas y stats demo en `src/data/zones.js`.
- Protocolo PDF e informe/metodologia en Documentos del autor (fuera del repo).
- No inventar testimonios, logos de clientes ni cifras de ventas reales no validadas; ejemplos hipoteticos deben etiquetarse como tales.

## Product Principles

1. Datos antes que corazonada: cada recomendacion muestra por que.
2. Degradacion elegante: sin API, el producto sigue con OSM/demo y lo dice.
3. Lenguaje de emprendedor, no de paper academico, en la interfaz.
4. Morelia primero: el artefacto se valida en zonas reales de la ciudad.
5. Terminado significa DoD: build, flujo usable, y evaluacion cuando corresponda — no “funciona en mi maquina”.

## Accessibility & Inclusion

Interfaz usable en escritorio y movil; respetar `prefers-reduced-motion`; contraste legible; foco visible en controles.

// Unified Master Historical Timeline Index & Geographical State Resolver
// Merges all 15 Historical Eras (68 Geographically Grounded Scenes) with existing
// KNOWN_WORLD_LOCATIONS coordinates without duplicating any geographical database.

import { KNOWN_WORLD_LOCATIONS } from '../data/knownWorldLocations.js'
import { HISTORICAL_TIMELINE_ERAS, HISTORICAL_ERAS_BY_ID } from './historicalEras.js'
import { HISTORICAL_EVENTS_EARLY } from './historicalEventsEarly.js'
import { HISTORICAL_EVENTS_LATE } from './historicalEventsLate.js'
import { ERA_BASE_TERRITORIES, FACTIONS, HISTORICAL_REGIONS } from './historicalTerritories.js'
import { CANON_STATUS, getCanonMeta } from './historicalAccuracy.js'

const LOCATIONS_BY_ID = new Map(KNOWN_WORLD_LOCATIONS.map((loc) => [loc.id, loc]))

export const HISTORICAL_EVENTS = [...HISTORICAL_EVENTS_EARLY, ...HISTORICAL_EVENTS_LATE].map(
  (ev, index) => ({
    ...ev,
    index,
    era: HISTORICAL_ERAS_BY_ID.get(ev.eraId) || HISTORICAL_TIMELINE_ERAS[0],
  })
)

export const HISTORICAL_EVENTS_BY_ID = new Map(HISTORICAL_EVENTS.map((e) => [e.id, e]))

export function getEraById(eraId) {
  return HISTORICAL_ERAS_BY_ID.get(eraId) || null
}

export function getEventById(eventId) {
  return HISTORICAL_EVENTS_BY_ID.get(eventId) || null
}

export function getEventsForEra(eraId) {
  return HISTORICAL_EVENTS.filter((e) => e.eraId === eraId)
}

export function getFirstEventIndexForEra(eraId) {
  const idx = HISTORICAL_EVENTS.findIndex((e) => e.eraId === eraId)
  return idx >= 0 ? idx : 0
}

export function getLocationCoordsById(locationId) {
  const loc = LOCATIONS_BY_ID.get(locationId)
  if (!loc) return null
  return {
    id: loc.id,
    name: loc.name,
    lat: loc.lat,
    lon: loc.lon,
    region: loc.region,
    continent: loc.continent,
    worldPosition: loc.worldPosition,
  }
}

// Compute complete active political territory map for any historical event
export function resolveTerritoriesForEvent(event) {
  if (!event) return {}
  const base = ERA_BASE_TERRITORIES[event.eraId] || {}
  const merged = { ...base, ...(event.territoryOverrides || {}) }
  const out = {}
  for (const [regionKey, entry] of Object.entries(merged)) {
    const geom = HISTORICAL_REGIONS[regionKey]
    const faction = FACTIONS[entry.faction]
    if (!geom || !faction) continue
    out[regionKey] = {
      regionId: regionKey,
      name: geom.name,
      lat: geom.lat,
      lon: geom.lon,
      rx: geom.rx,
      ry: geom.ry,
      factionId: faction.id,
      factionLabel: faction.label,
      color: faction.color,
      approximate: Boolean(entry.approximate),
      disputed: Boolean(entry.disputed),
    }
  }
  return out
}

export function getActiveFactionsForEvent(event) {
  const territories = resolveTerritoriesForEvent(event)
  const seen = new Map()
  for (const t of Object.values(territories)) {
    if (!seen.has(t.factionId)) {
      seen.set(t.factionId, {
        id: t.factionId,
        label: t.factionLabel,
        color: t.color,
        disputed: t.disputed,
        approximate: t.approximate,
      })
    }
  }
  return Array.from(seen.values())
}

// Compute era-dependent 3D architectural states for Valyria, Harrenhal, Chroyane & Dragonstone
// so the exact same geographical locations visually transform across historical eras without duplicating the map.
export function resolveArchitecturalStatesForEvent(event) {
  if (!event) return null
  const idx = typeof event.index === 'number' ? event.index : 0
  const idxRhoynar = HISTORICAL_EVENTS_BY_ID.get('rhoynar-exodus-essos')?.index ?? 16
  const idxDragonstoneSettled = HISTORICAL_EVENTS_BY_ID.get('exodus-dragonstone-settled')?.index ?? 23
  const idxDoomErupt = HISTORICAL_EVENTS_BY_ID.get('doom-fourteen-flames-erupt')?.index ?? 26
  const idxDoomAftermath = HISTORICAL_EVENTS_BY_ID.get('doom-smoking-sea-aftermath')?.index ?? 28
  const idxHarrenhalBurn = HISTORICAL_EVENTS_BY_ID.get('conquest-burning-harrenhal')?.index ?? 31

  const valyriaState =
    idx < idxDoomErupt
      ? 'pristine'
      : idx < idxDoomAftermath
        ? 'cataclysm'
        : 'ruined'

  const chroyaneState = idx < idxRhoynar ? 'pristine' : 'ruined'
  const dragonstoneState = idx < idxDragonstoneSettled ? 'outpost' : 'default'
  const harrenhalState = idx < idxHarrenhalBurn ? 'pristine' : 'ruined'

  return {
    valyria: valyriaState,
    chroyane: chroyaneState,
    'ghoyan-drohe': chroyaneState,
    dragonstone: dragonstoneState,
    harrenhal: harrenhalState,
  }
}

export {
  HISTORICAL_TIMELINE_ERAS,
  HISTORICAL_REGIONS,
  FACTIONS,
  CANON_STATUS,
  getCanonMeta,
}

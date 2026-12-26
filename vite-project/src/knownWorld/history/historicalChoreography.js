// Data-Driven Historical Scene Choreography & Camera Perspective Registry
// Provides tailored camera angles, distances, descent curves, orbit behavior,
// route/dragon tracking, formation styles, and 4-phase action schedules for every
// historical scene across all 15 eras, with bespoke director configs for major events.

export const SCENE_TYPES = {
  BATTLE: 'battle',
  SIEGE: 'siege',
  DRAGON_BATTLE: 'dragon-battle',
  CORONATION: 'coronation',
  MIGRATION: 'migration',
  LONG_NIGHT: 'long-night',
}

// Default camera & choreography profiles mapped to KnownWorldEngine planar world units
const ARCHETYPE_PROFILES = {
  [SCENE_TYPES.BATTLE]: {
    camera: {
      approachDistance: 34,
      actionDistance: 23,
      tilt: 0.56,
      actionTilt: 0.72,
      startYaw: -0.26,
      orbitYaw: 0.54,
      orbit: true,
      trackDragon: false,
      trackRoute: false,
    },
    timings: { intro: 1.5, action: 7.5, hold: 2.2, conclusion: 1.4 },
    formationStyle: 'clash',
    choreography: {
      introduction: ['reveal-terrain', 'position-opposing-armies'],
      primaryAction: ['army-advance', 'archer-volleys', 'cavalry-charge', 'battle-clash'],
      secondaryEffects: ['dust-plumes', 'battle-shockwaves'],
      conclusion: ['rout-and-hold', 'territory-shift'],
    },
  },
  [SCENE_TYPES.SIEGE]: {
    camera: {
      approachDistance: 25,
      actionDistance: 17.5,
      tilt: 0.68,
      actionTilt: 0.8,
      startYaw: -0.35,
      orbitYaw: 0.72,
      orbit: true,
      trackDragon: false,
      trackRoute: false,
    },
    timings: { intro: 1.5, action: 7.4, hold: 2.2, conclusion: 1.4 },
    formationStyle: 'siege-ring',
    choreography: {
      introduction: ['approach-stronghold', 'reveal-defenders'],
      primaryAction: ['encircle-walls', 'siege-assault', 'fire-and-breach'],
      secondaryEffects: ['castle-flames', 'smoke-columns', 'siege-damage'],
      conclusion: ['banner-change', 'ruin-aftermath'],
    },
  },
  [SCENE_TYPES.DRAGON_BATTLE]: {
    camera: {
      approachDistance: 33,
      actionDistance: 22,
      tilt: 0.56,
      actionTilt: 0.68,
      startYaw: -0.4,
      orbitYaw: 0.92,
      orbit: true,
      trackDragon: true,
      trackRoute: false,
    },
    timings: { intro: 1.5, action: 8.4, hold: 2.3, conclusion: 1.5 },
    formationStyle: 'dragon-strike',
    choreography: {
      introduction: ['wide-aerial-reveal', 'dragons-enter-sky'],
      primaryAction: ['aerial-circling', 'diving-fire-passes', 'dragon-duel'],
      secondaryEffects: ['fire-embers', 'impact-blasts', 'rising-smoke'],
      conclusion: ['stable-overview', 'territory-and-scars'],
    },
  },
  [SCENE_TYPES.CORONATION]: {
    camera: {
      approachDistance: 20,
      actionDistance: 14.5,
      tilt: 0.72,
      actionTilt: 0.82,
      startYaw: -0.18,
      orbitYaw: 0.36,
      orbit: true,
      trackDragon: false,
      trackRoute: false,
    },
    timings: { intro: 1.6, action: 5.8, hold: 2.0, conclusion: 1.2 },
    formationStyle: 'ceremonial',
    choreography: {
      introduction: ['approach-seat', 'spotlight-landmark'],
      primaryAction: ['heraldic-banners-rise', 'realm-allegiance-shift'],
      secondaryEffects: ['subtle-spotlight-pulse'],
      conclusion: ['political-consolidation'],
    },
  },
  [SCENE_TYPES.MIGRATION]: {
    camera: {
      approachDistance: 46,
      actionDistance: 38,
      tilt: 0.42,
      actionTilt: 0.52,
      startYaw: -0.12,
      orbitYaw: 0.24,
      orbit: true,
      trackDragon: false,
      trackRoute: true,
    },
    timings: { intro: 1.5, action: 7.2, hold: 2.0, conclusion: 1.3 },
    formationStyle: 'column',
    choreography: {
      introduction: ['wide-regional-perspective', 'reveal-corridor'],
      primaryAction: ['column-march', 'fleet-crossing', 'frontier-settlement'],
      secondaryEffects: ['marching-dust', 'ship-wakes'],
      conclusion: ['territorial-expansion'],
    },
  },
  [SCENE_TYPES.LONG_NIGHT]: {
    camera: {
      approachDistance: 42,
      actionDistance: 24,
      tilt: 0.48,
      actionTilt: 0.68,
      startYaw: -0.22,
      orbitYaw: 0.48,
      orbit: true,
      trackDragon: false,
      trackRoute: false,
    },
    timings: { intro: 1.7, action: 8.6, hold: 2.4, conclusion: 1.5 },
    formationStyle: 'shield-wall',
    choreography: {
      introduction: ['northern-wide-aerial', 'frost-front-expands'],
      primaryAction: ['dead-advance', 'shield-wall-clash', 'ice-and-fire'],
      secondaryEffects: ['blizzard-intensifies', 'frost-creep', 'fire-trenches'],
      conclusion: ['northern-aftermath'],
    },
  },
}

// Bespoke Director Overrides for Iconic Historical Events (Phase 4)
export const EVENT_CHOREOGRAPHY_OVERRIDES = {
  // --- Dawn Age & Long Night ---
  'dawn-arm-of-dorne': {
    sceneType: SCENE_TYPES.MIGRATION,
    camera: { approachDistance: 48, actionDistance: 36, tilt: 0.4, actionTilt: 0.54, startYaw: 0.14, orbitYaw: -0.26, trackRoute: true },
    formationStyle: 'column',
    effects: { dust: true, weirwood: true },
  },
  'dawn-the-pact': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 22, actionDistance: 15.5, tilt: 0.64, actionTilt: 0.78, startYaw: -0.2, orbitYaw: 0.44 },
    effects: { weirwood: true },
  },
  'long-night-descent': {
    sceneType: SCENE_TYPES.LONG_NIGHT,
    camera: { approachDistance: 46, actionDistance: 30, tilt: 0.46, actionTilt: 0.6, startYaw: -0.15, orbitYaw: 0.34, trackRoute: true },
    effects: { frostSurge: true, blizzard: true },
  },
  'long-night-raising-wall': {
    sceneType: SCENE_TYPES.LONG_NIGHT,
    camera: { approachDistance: 34, actionDistance: 21, tilt: 0.58, actionTilt: 0.76, startYaw: -0.45, orbitYaw: 0.85 },
    effects: { wallBuild: true, frostSurge: true },
  },

  // --- Rhoynar Migration ---
  'rhoynar-exodus-essos': {
    sceneType: SCENE_TYPES.MIGRATION,
    camera: { approachDistance: 54, actionDistance: 42, tilt: 0.38, actionTilt: 0.48, startYaw: 0.08, orbitYaw: -0.2, trackRoute: true },
    effects: { navalWakes: true },
  },
  'rhoynar-landing-sunspear': {
    sceneType: SCENE_TYPES.SIEGE,
    camera: { approachDistance: 28, actionDistance: 18, tilt: 0.62, actionTilt: 0.76, startYaw: 0.25, orbitYaw: 0.52 },
    effects: { burningShips: true, navalWakes: true },
  },

  // --- 114 BC Targaryen Exodus (5-Scene Sequence) ---
  'exodus-valyria-zenith': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 32, actionDistance: 17.5, tilt: 0.52, actionTilt: 0.76, startYaw: -0.28, orbitYaw: 0.58 },
    timings: { intro: 1.6, action: 7.4, hold: 2.2, conclusion: 1.4 },
    effects: { navalWakes: true, dragonFormation: 'royal-circle' },
  },
  'exodus-daenys-dreamer': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 24, actionDistance: 13.5, tilt: 0.62, actionTilt: 0.8, startYaw: -0.35, orbitYaw: 0.42 },
    timings: { intro: 1.7, action: 7.0, hold: 2.2, conclusion: 1.4 },
    effects: { restrainedSomber: true },
  },
  'exodus-aenar-departure': {
    sceneType: SCENE_TYPES.MIGRATION,
    camera: { approachDistance: 26, actionDistance: 17, tilt: 0.58, actionTilt: 0.74, startYaw: 0.24, orbitYaw: -0.44 },
    timings: { intro: 1.6, action: 7.6, hold: 2.1, conclusion: 1.3 },
    effects: { navalWakes: true },
  },
  'exodus-voyage-dragonstone': {
    sceneType: SCENE_TYPES.MIGRATION,
    camera: {
      approachDistance: 36,
      actionDistance: 20,
      tilt: 0.46,
      actionTilt: 0.72,
      startYaw: 0.12,
      orbitYaw: -0.24,
      trackRoute: true,
      journeyFromId: 'valyria',
      journeyToId: 'dragonstone',
      journeyCruiseDistance: 64,
    },
    timings: { intro: 1.5, action: 9.8, hold: 2.3, conclusion: 1.4 },
    effects: { navalWakes: true },
  },
  'exodus-dragonstone-settled': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 22, actionDistance: 13.8, tilt: 0.66, actionTilt: 0.82, startYaw: 0.3, orbitYaw: 0.52 },
    timings: { intro: 1.6, action: 6.8, hold: 2.2, conclusion: 1.3 },
    effects: { navalWakes: true, dragonFormation: 'royal-circle' },
  },

  // --- 102 BC The Doom of Valyria (6-Stage Catastrophe Sequence — 12 Years After Exodus) ---
  'doom-freehold-final-days': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 38, actionDistance: 19, tilt: 0.46, actionTilt: 0.72, startYaw: -0.25, orbitYaw: 0.54 },
    timings: { intro: 1.7, action: 7.4, hold: 2.1, conclusion: 1.3 },
    effects: { navalWakes: true },
  },
  'doom-signs-of-catastrophe': {
    sceneType: SCENE_TYPES.SIEGE,
    camera: { approachDistance: 28, actionDistance: 16.5, tilt: 0.58, actionTilt: 0.78, startYaw: -0.32, orbitYaw: 0.56 },
    timings: { intro: 1.6, action: 7.8, hold: 2.2, conclusion: 1.3 },
    effects: { heavySmoke: true },
  },
  'doom-fourteen-flames-erupt': {
    sceneType: SCENE_TYPES.SIEGE,
    // Approach close to the Fourteen Flames, then pull BACK dramatically during the eruption to reveal continental scale!
    camera: { approachDistance: 19, actionDistance: 35, tilt: 0.76, actionTilt: 0.54, startYaw: -0.22, orbitYaw: 0.66 },
    timings: { intro: 1.6, action: 9.6, hold: 2.5, conclusion: 1.5 },
    effects: { heavySmoke: true, castleDestruction: true, pullbackOnConclusion: true },
  },
  'doom-destruction-valyria': {
    sceneType: SCENE_TYPES.SIEGE,
    camera: { approachDistance: 27, actionDistance: 19.5, tilt: 0.64, actionTilt: 0.76, startYaw: 0.28, orbitYaw: -0.78 },
    timings: { intro: 1.5, action: 9.2, hold: 2.4, conclusion: 1.5 },
    effects: { heavySmoke: true, castleDestruction: true, pullbackOnConclusion: true },
  },
  'doom-smoking-sea-aftermath': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 34, actionDistance: 18, tilt: 0.52, actionTilt: 0.74, startYaw: -0.34, orbitYaw: 0.58 },
    timings: { intro: 1.7, action: 7.8, hold: 2.4, conclusion: 1.4 },
    effects: { heavySmoke: true },
  },
  'doom-dragonstone-survival': {
    sceneType: SCENE_TYPES.MIGRATION,
    // Emotional conclusion: long cinematic journey from shattered Valyria all the way across the sea to intact Dragonstone!
    camera: {
      approachDistance: 30,
      actionDistance: 15.5,
      tilt: 0.54,
      actionTilt: 0.8,
      startYaw: -0.18,
      orbitYaw: 0.42,
      trackRoute: true,
      journeyFromId: 'valyria',
      journeyToId: 'dragonstone',
      journeyCruiseDistance: 72,
    },
    timings: { intro: 1.6, action: 10.2, hold: 2.8, conclusion: 1.5 },
    effects: { dragonFormation: 'royal-circle' },
  },

  // --- Aegon's Conquest ---
  'conquest-harrenhal-construction': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 28, actionDistance: 16.5, tilt: 0.6, actionTilt: 0.78, startYaw: -0.34, orbitYaw: 0.64 },
    timings: { intro: 1.6, action: 7.4, hold: 2.3, conclusion: 1.4 },
    effects: {},
  },
  'conquest-aegon-landing': {
    sceneType: SCENE_TYPES.DRAGON_BATTLE,
    camera: { approachDistance: 36, actionDistance: 19.5, tilt: 0.5, actionTilt: 0.72, startYaw: 0.32, orbitYaw: -0.58, trackDragon: false },
    timings: { intro: 1.6, action: 8.2, hold: 2.3, conclusion: 1.4 },
    formationStyle: 'amphibious-landing',
    choreography: {
      introduction: ['wide-blackwater-bay', 'targaryen-fleet-approaches'],
      primaryAction: ['amphibious-landing', 'three-dragons-circle-aegonfort', 'settlement-rises'],
      secondaryEffects: ['naval-wakes', 'early-bastion-glow'],
      conclusion: ['blackwater-foothold'],
    },
    effects: { navalWakes: true, dragonFormation: 'v-patrol' },
  },
  'conquest-burning-harrenhal': {
    sceneType: SCENE_TYPES.DRAGON_BATTLE,
    camera: { approachDistance: 28, actionDistance: 17, tilt: 0.64, actionTilt: 0.82, startYaw: -0.32, orbitYaw: 0.88, trackDragon: true },
    timings: { intro: 1.5, action: 8.6, hold: 2.3, conclusion: 1.5 },
    formationStyle: 'siege-ring',
    effects: { dragonDive: true, castleDestruction: true, heavySmoke: true },
  },
  'conquest-field-of-fire': {
    sceneType: SCENE_TYPES.DRAGON_BATTLE,
    camera: { approachDistance: 38, actionDistance: 24, tilt: 0.52, actionTilt: 0.7, startYaw: -0.3, orbitYaw: 0.76, trackDragon: true },
    timings: { intro: 1.6, action: 9.0, hold: 2.5, conclusion: 1.5 },
    formationStyle: 'clash',
    choreography: {
      introduction: ['reach-plains-overview', 'gardener-lannister-host-deployed'],
      primaryAction: ['three-dragons-descend', 'coordinated-fire-sweeps', 'allied-host-routs'],
      secondaryEffects: ['sweeping-flames', 'smoke-columns', 'embers', 'dust-plumes'],
      conclusion: ['field-of-fire-victory', 'reach-westerlands-submit'],
    },
    effects: { dragonFormation: 'triple-sweep', dragonDive: true, heavySmoke: true, dust: true },
  },
  'conquest-iron-throne-founded': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 22, actionDistance: 14, tilt: 0.7, actionTilt: 0.84, startYaw: 0.24, orbitYaw: 0.42 },
    effects: { dragonFormation: 'royal-circle' },
  },

  // --- Dance of the Dragons ---
  'dance-rooks-rest': {
    sceneType: SCENE_TYPES.DRAGON_BATTLE,
    camera: { approachDistance: 28, actionDistance: 17.5, tilt: 0.64, actionTilt: 0.78, startYaw: -0.28, orbitYaw: 0.82, trackDragon: true },
    timings: { intro: 1.5, action: 8.6, hold: 2.3, conclusion: 1.5 },
    formationStyle: 'siege-ring',
    choreography: {
      introduction: ['approach-rooks-rest', 'reveal-defenders'],
      primaryAction: ['cole-host-advances', 'meleys-sunfyre-vhagar-clash', 'aerial-dive-strike'],
      secondaryEffects: ['fire-embers', 'castle-damage', 'battle-shockwaves'],
      conclusion: ['burnt-keep-aftermath'],
    },
    effects: { dragonDuel: true, dragonDive: true, castleDestruction: true, heavySmoke: true },
  },
  'dance-sowing-gullet': {
    sceneType: SCENE_TYPES.DRAGON_BATTLE,
    camera: { approachDistance: 34, actionDistance: 22, tilt: 0.56, actionTilt: 0.7, startYaw: 0.35, orbitYaw: 0.74, trackDragon: true },
    effects: { burningShips: true, navalWakes: true, dragonDive: true },
  },
  'dance-gods-eye': {
    sceneType: SCENE_TYPES.DRAGON_BATTLE,
    camera: { approachDistance: 32, actionDistance: 18.5, tilt: 0.54, actionTilt: 0.74, startYaw: -0.42, orbitYaw: 1.12, trackDragon: true },
    timings: { intro: 1.7, action: 9.4, hold: 2.5, conclusion: 1.6 },
    formationStyle: 'dragon-strike',
    choreography: {
      introduction: ['aerial-gods-eye-lake', 'descend-over-waters'],
      primaryAction: ['caraxes-vhagar-spiral', 'evasive-climbs-and-dives', 'fatal-lake-plunge'],
      secondaryEffects: ['fire-bursts', 'lake-shockwave', 'embers'],
      conclusion: ['gods-eye-silence'],
    },
    effects: { dragonDuel: true, dragonDive: true, lakeClash: true },
  },

  // --- Robert's Rebellion ---
  'rebellion-trident': {
    sceneType: SCENE_TYPES.BATTLE,
    camera: { approachDistance: 35, actionDistance: 21, tilt: 0.54, actionTilt: 0.74, startYaw: -0.34, orbitYaw: 0.68 },
    timings: { intro: 1.6, action: 8.6, hold: 2.4, conclusion: 1.5 },
    formationStyle: 'river-crossing-clash',
    choreography: {
      introduction: ['trident-river-overview', 'rebel-and-royalist-lines'],
      primaryAction: ['cavalry-charge-into-ford', 'infantry-clash', 'ruby-ford-decisive-strike'],
      secondaryEffects: ['archer-volleys', 'dust-plumes', 'battle-shockwaves'],
      conclusion: ['royalist-rout', 'path-to-capital-open'],
    },
    effects: { cavalryCharge: true, archerVolleys: true, dust: true },
  },
  'rebellion-sack-kings-landing': {
    sceneType: SCENE_TYPES.SIEGE,
    camera: { approachDistance: 24, actionDistance: 15.5, tilt: 0.68, actionTilt: 0.82, startYaw: 0.28, orbitYaw: 0.65 },
    effects: { castleDestruction: true, heavySmoke: true },
  },

  // --- Greyjoy Rebellion ---
  'greyjoy-burning-lannisport': {
    sceneType: SCENE_TYPES.SIEGE,
    camera: { approachDistance: 26, actionDistance: 17, tilt: 0.64, actionTilt: 0.78, startYaw: -0.4, orbitYaw: 0.56 },
    effects: { burningShips: true, navalWakes: true, heavySmoke: true },
  },
  'greyjoy-fair-isle': {
    sceneType: SCENE_TYPES.BATTLE,
    camera: { approachDistance: 32, actionDistance: 22, tilt: 0.54, actionTilt: 0.68, startYaw: -0.3, orbitYaw: 0.6 },
    effects: { burningShips: true, navalWakes: true },
  },

  // --- War of the Five Kings ---
  'wot5k-blackwater': {
    sceneType: SCENE_TYPES.SIEGE,
    camera: { approachDistance: 30, actionDistance: 17.5, tilt: 0.56, actionTilt: 0.76, startYaw: 0.52, orbitYaw: -0.64 },
    timings: { intro: 1.6, action: 9.0, hold: 2.4, conclusion: 1.5 },
    formationStyle: 'naval-assault',
    choreography: {
      introduction: ['approach-from-blackwater-bay', 'baratheon-fleet-advances'],
      primaryAction: ['harbor-defense-engaged', 'wildfire-chain-detonation', 'lannister-tyrell-relief'],
      secondaryEffects: ['wildfire-explosion', 'burning-ships', 'emerald-smoke', 'naval-wakes'],
      conclusion: ['shattered-fleet-aftermath', 'iron-throne-saved'],
    },
    effects: { wildfireBlast: true, burningShips: true, navalWakes: true, heavySmoke: true },
  },
  'wot5k-red-wedding': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 26, actionDistance: 16.5, tilt: 0.62, actionTilt: 0.76, startYaw: -0.22, orbitYaw: 0.34 },
    timings: { intro: 1.7, action: 6.4, hold: 2.3, conclusion: 1.4 },
    formationStyle: 'restrained-encirclement',
    choreography: {
      introduction: ['twins-river-overview', 'approach-bridge-fortress'],
      primaryAction: ['restrained-betrayal-pulse', 'stark-campaign-collapses'],
      secondaryEffects: ['somber-crimson-glow'],
      conclusion: ['north-and-riverlands-fractured'],
    },
    effects: { restrainedSomber: true },
  },

  // --- Daenerys's Return ---
  'return-battle-bastards': {
    sceneType: SCENE_TYPES.BATTLE,
    camera: { approachDistance: 30, actionDistance: 18.5, tilt: 0.58, actionTilt: 0.76, startYaw: -0.25, orbitYaw: 0.66 },
    formationStyle: 'shield-wall',
    effects: { cavalryCharge: true, archerVolleys: true, dust: true },
  },
  'return-goldroad-loot-train': {
    sceneType: SCENE_TYPES.DRAGON_BATTLE,
    camera: { approachDistance: 32, actionDistance: 20, tilt: 0.56, actionTilt: 0.72, startYaw: -0.28, orbitYaw: 0.72, trackDragon: true },
    effects: { dragonDive: true, cavalryCharge: true, heavySmoke: true, dust: true },
  },

  // --- The Long Night & Great War (TV Canon) ---
  'great-war-fall-of-wall': {
    sceneType: SCENE_TYPES.LONG_NIGHT,
    camera: { approachDistance: 36, actionDistance: 19, tilt: 0.52, actionTilt: 0.76, startYaw: 0.42, orbitYaw: -0.78, trackDragon: true },
    timings: { intro: 1.7, action: 9.0, hold: 2.4, conclusion: 1.5 },
    formationStyle: 'dead-advance',
    choreography: {
      introduction: ['full-scale-wall-overview', 'approach-eastwatch'],
      primaryAction: ['army-of-dead-gathers', 'viserion-ice-flame-dive', 'wall-shatters'],
      secondaryEffects: ['ice-breach-explosion', 'frost-surge', 'blizzard'],
      conclusion: ['northern-passage-opened'],
    },
    effects: { wallBreach: true, dragonDive: true, frostSurge: true, blizzard: true },
  },
  'great-war-battle-winterfell': {
    sceneType: SCENE_TYPES.LONG_NIGHT,
    camera: { approachDistance: 36, actionDistance: 18.5, tilt: 0.5, actionTilt: 0.76, startYaw: -0.32, orbitYaw: 0.84, trackDragon: false },
    timings: { intro: 1.8, action: 9.6, hold: 2.6, conclusion: 1.6 },
    formationStyle: 'shield-wall',
    choreography: {
      introduction: ['wide-winterfell-blizzard', 'living-defensive-lines'],
      primaryAction: ['army-of-dead-surges', 'descend-into-battle', 'dragons-and-fire-trenches'],
      secondaryEffects: ['blizzard', 'fire-trenches', 'frost-surge', 'battle-shockwaves'],
      conclusion: ['night-king-falls', 'dawn-over-winterfell'],
    },
    effects: { dragonDuel: true, blizzard: true, frostSurge: true, fireTrenches: true, archerVolleys: true },
  },

  // --- Final War (TV Canon) ---
  'final-war-battle-kings-landing': {
    sceneType: SCENE_TYPES.DRAGON_BATTLE,
    camera: { approachDistance: 30, actionDistance: 16.5, tilt: 0.58, actionTilt: 0.78, startYaw: 0.36, orbitYaw: -0.86, trackDragon: true },
    timings: { intro: 1.7, action: 9.4, hold: 2.6, conclusion: 1.8 },
    formationStyle: 'siege-ring',
    choreography: {
      introduction: ['approach-kings-landing-above', 'defensive-walls-and-fleet'],
      primaryAction: ['attacking-forces-engage', 'drogon-strafing-passes', 'spreading-city-destruction'],
      secondaryEffects: ['wildfire-chains', 'castle-destruction', 'heavy-smoke', 'embers'],
      conclusion: ['wide-ruined-capital-pullback'],
    },
    effects: { dragonDive: true, castleDestruction: true, heavySmoke: true, burningShips: true, pullbackOnConclusion: true },
  },
  'final-war-six-kingdoms-independent-north': {
    sceneType: SCENE_TYPES.CORONATION,
    camera: { approachDistance: 24, actionDistance: 16, tilt: 0.66, actionTilt: 0.78, startYaw: -0.15, orbitYaw: 0.42 },
    effects: {},
  },
}

function classifySceneType(event) {
  if (!event) return SCENE_TYPES.CORONATION
  if (event.eraId === 'long-night' || event.eraId === 'great-war') {
    return SCENE_TYPES.LONG_NIGHT
  }
  const hasDragons = (event.dragons || []).length > 0
  const hasBattles = (event.battleMarkers || []).length > 0
  const hasArmies = (event.armies || []).length > 0
  const states = (event.castleStates || []).map((c) => c.state)
  const hasDestruction = states.some((s) => ['burning', 'destroyed', 'wildfire', 'breached'].includes(s))
  const titleLower = String(event.title || '').toLowerCase()

  if (hasDragons && (hasBattles || hasDestruction || /dragon|fire|gods eye|rook|gullet|harrenhal|bells/.test(titleLower))) {
    return SCENE_TYPES.DRAGON_BATTLE
  }
  if (
    event.eraId === 'dawn-age' ||
    event.eraId === 'rhoynar-migration' ||
    /cross|exodus|migration|sails|invasion|march/.test(titleLower)
  ) {
    if (!hasBattles) return SCENE_TYPES.MIGRATION
  }
  if (hasDestruction || /siege|storm|sack|fall of|burning|blackwater|pyke/.test(titleLower)) {
    return SCENE_TYPES.SIEGE
  }
  if (hasBattles || (hasArmies && /battle|war|rebellion|field|trident|whispering|bastards|redgrass/.test(titleLower))) {
    return SCENE_TYPES.BATTLE
  }
  if (hasArmies && (event.routes || []).length > 0 && /fleet|landing|campaign|advance/.test(titleLower)) {
    return SCENE_TYPES.MIGRATION
  }
  return SCENE_TYPES.CORONATION
}

export function resolveSceneChoreography(event, nextEvent = null) {
  const override = (event && EVENT_CHOREOGRAPHY_OVERRIDES[event.id]) || {}
  const sceneType = override.sceneType || classifySceneType(event)
  const base = ARCHETYPE_PROFILES[sceneType] || ARCHETYPE_PROFILES[SCENE_TYPES.CORONATION]

  const hasFleets = (event?.armies || []).some((a) => a.kind === 'fleet')
  const hasCavalry = (event?.armies || []).some((a) => a.kind === 'cavalry')
  const hasWildfire = (event?.castleStates || []).some((c) => c.state === 'wildfire')
  const hasBurning = (event?.castleStates || []).some((c) => c.state === 'burning' || c.state === 'destroyed')
  const hasWeirwood = (event?.castleStates || []).some((c) => c.state === 'weirwood')
  const hasBreach = (event?.castleStates || []).some((c) => c.state === 'breached')
  const hasConstructing = (event?.castleStates || []).some((c) => c.state === 'constructing')

  return {
    id: event?.id || 'unknown',
    locationId: event?.locationId || 'kings-landing',
    sceneType,
    camera: { ...base.camera, ...(override.camera || {}) },
    timings: { ...base.timings, ...(override.timings || {}) },
    formationStyle: override.formationStyle || base.formationStyle,
    choreography: {
      introduction: override.choreography?.introduction || base.choreography.introduction,
      primaryAction: override.choreography?.primaryAction || base.choreography.primaryAction,
      secondaryEffects: override.choreography?.secondaryEffects || base.choreography.secondaryEffects,
      conclusion: override.choreography?.conclusion || base.choreography.conclusion,
    },
    effects: {
      dust: hasCavalry || sceneType === SCENE_TYPES.BATTLE || sceneType === SCENE_TYPES.MIGRATION,
      navalWakes: hasFleets,
      burningShips: hasFleets && (hasWildfire || hasBurning),
      archerVolleys: sceneType === SCENE_TYPES.BATTLE || sceneType === SCENE_TYPES.SIEGE,
      cavalryCharge: hasCavalry,
      dragonDive: (event?.dragons || []).length > 0 && (sceneType === SCENE_TYPES.DRAGON_BATTLE || hasBurning),
      dragonDuel: (event?.dragons || []).length >= 2 && sceneType === SCENE_TYPES.DRAGON_BATTLE,
      wildfireBlast: hasWildfire,
      castleDestruction: hasBurning,
      heavySmoke: hasBurning || hasWildfire,
      weirwood: hasWeirwood,
      wallBuild: hasConstructing,
      wallBreach: hasBreach,
      frostSurge: Boolean(event?.environmentEffect?.frost >= 0.45),
      blizzard: Boolean(event?.environmentEffect?.frost >= 0.65),
      pullbackOnConclusion: sceneType === SCENE_TYPES.DRAGON_BATTLE || hasBurning,
      ...(override.effects || {}),
    },
    transition: {
      nextSceneId: nextEvent?.id || null,
      nextLocationId: nextEvent?.locationId || null,
    },
  }
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Map, ArrowLeft, RefreshCw, AlertTriangle, Globe, Crosshair, Layers, ChevronRight, X } from 'lucide-react'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import { soundMixer } from '../systems/soundMixer'
import { WORLD_CONTINENTS } from '../knownWorld/data/knownWorldGeography'
import { KNOWN_WORLD_LOCATIONS, getLocationRevealSubtitle } from '../knownWorld/data/knownWorldLocations'
import { DEFAULT_DISPLAY_SETTINGS } from '../knownWorld/engine/oceanAndAtmosphere'
import { KnownWorldEngine } from '../knownWorld/engine/KnownWorldEngine'
import { detectDeviceProfile, resolveEffectiveQuality } from '../knownWorld/engine/deviceCapabilities'
import OpeningSequence from '../knownWorld/components/OpeningSequence'
import WorldTopBar from '../knownWorld/components/WorldTopBar'
import WorldSidebarLeft from '../knownWorld/components/WorldSidebarLeft'
import WorldDossierPanel from '../knownWorld/components/WorldDossierPanel'
import WorldBottomBar from '../knownWorld/components/WorldBottomBar'
import MobileHud from '../knownWorld/components/MobileHud'
import TourControlBar from '../knownWorld/components/TourControlBar'
import HistoricalTimeline from '../knownWorld/history/components/HistoricalTimeline'
import HistoricalSceneList from '../knownWorld/history/components/HistoricalSceneList'
import HistoricalEventDossier from '../knownWorld/history/components/HistoricalEventDossier'
import HistoricalLegend from '../knownWorld/history/components/HistoricalLegend'
import HistoricalTitleCard from '../knownWorld/history/components/HistoricalTitleCard'
import '../knownWorld/KnownWorld.css'
import '../knownWorld/history/components/HistoricalTimeMachine.css'

export default function KnownWorld() {
  const { chronicle, navigateRealm, visitLocation } = useRealm()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialLocParam = searchParams.get('loc')

  const rootRef = useRef(null)
  const canvasHostRef = useRef(null)
  const engineRef = useRef(null)
  const discoveryTimerRef = useRef(null)
  const revealTimerRef = useRef(null)
  const interactTimerRef = useRef(null)

  const [deviceProfile] = useState(() => detectDeviceProfile())
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  const [isTabletViewport, setIsTabletViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 && window.innerWidth <= 1180 : false
  )
  const [webglReady, setWebglReady] = useState(() => deviceProfile.webglSupported)
  const [contextLost, setContextLost] = useState(false)
  const [initError, setInitError] = useState(false)
  const [retryToken, setRetryToken] = useState(0)

  const [showOpening, setShowOpening] = useState(() => !initialLocParam)
  const [qualityMode, setQualityMode] = useState('auto')
  const quality = resolveEffectiveQuality(qualityMode, deviceProfile)
  const historyRestoreRef = useRef(null)
  const [lightingMode, setLightingMode] = useState('day')
  const [viewMode, setViewMode] = useState('explore')
  const [displaySettings, setDisplaySettings] = useState(() => ({ ...DEFAULT_DISPLAY_SETTINGS }))
  const [overlayMode, setOverlayMode] = useState('physical')
  const [showRegionBorders, setShowRegionBorders] = useState(false)
  const [focusedRegionId, setFocusedRegionId] = useState(null)
  const [eraId, setEraId] = useState('five-kings')
  const [chronologyStep, setChronologyStep] = useState(5)
  const [tourState, setTourState] = useState(null)
  const [historyState, setHistoryState] = useState(null)
  const [historyExpanded, setHistoryExpanded] = useState(false)
  const [historyScenesOpen, setHistoryScenesOpen] = useState(false)
  const [historyDossierOpen, setHistoryDossierOpen] = useState(false)
  const [historyLegendOpen, setHistoryLegendOpen] = useState(false)
  const [hudMode, setHudMode] = useState('full') // 'cinematic' | 'full' | 'clean'
  const cleanHud = hudMode === 'clean'
  const [hudDimmed, setHudDimmed] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showRenderStats, setShowRenderStats] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)

  const [leftOpen, setLeftOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1100)
  const [rightOpen, setRightOpen] = useState(() => Boolean(initialLocParam))
  const [rightTab, setRightTab] = useState('dossier')
  const [sheetExpanded, setSheetExpanded] = useState(false)

  const [selectedLocation, setSelectedLocation] = useState(() => {
    if (!initialLocParam) return null
    return KNOWN_WORLD_LOCATIONS.find((l) => l.id === initialLocParam) || null
  })
  const [discoveredIds, setDiscoveredIds] = useState(() => new Set())
  const [discoveryToast, setDiscoveryToast] = useState(null)
  const [revealBanner, setRevealBanner] = useState(null)
  const [telemetry, setTelemetry] = useState({
    lat: 12,
    lon: 14,
    distance: 176,
    zoomMeta: { level: 1, name: 'CONTINENTAL OVERVIEW', label: 'Continents, Seas & Major Capitals' },
    regionId: null,
    regionName: 'The Narrow Sea',
    continentName: 'Westeros',
    focusedRegionId: null,
    showRegionBorders: false,
    weatherType: 'clear',
    labels: [],
  })

  const reducedMotion = Boolean(
    chronicle.settings?.reducedMotion ||
      (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  )

  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 767px)')
    const mqTablet = window.matchMedia('(min-width: 768px) and (max-width: 1180px)')
    const syncBreakpoints = () => {
      const mobile = mqMobile.matches
      const tablet = mqTablet.matches
      setIsMobileViewport(mobile)
      setIsTabletViewport(tablet)
      if (mobile) {
        setSheetExpanded(false)
      }
      // On narrow/tablet screens, never allow both sidebars open simultaneously
      if (mobile || tablet) {
        setLeftOpen((prevLeft) => {
          if (prevLeft && rightOpen) return false
          return prevLeft
        })
      }
    }
    mqMobile.addEventListener?.('change', syncBreakpoints)
    mqTablet.addEventListener?.('change', syncBreakpoints)
    return () => {
      mqMobile.removeEventListener?.('change', syncBreakpoints)
      mqTablet.removeEventListener?.('change', syncBreakpoints)
    }
  }, [rightOpen])

  // Sync HUD mode with 3D engine so map labels declutter cleanly per display mode
  useEffect(() => {
    engineRef.current?.setHudMode?.(hudMode)
  }, [hudMode])

  // Keep the 3D camera optical center aligned to the unobstructed map area when panels/sheets are open
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    if (cleanHud || showOpening) {
      engine.setViewportInsets({ left: 0, right: 0, bottom: 0 })
      return
    }
    const histActive = Boolean(historyState?.active)
    const histRightDrawer = histActive && (historyDossierOpen || historyLegendOpen)
    const histLeftDrawer = histActive && historyScenesOpen
    if (isMobileViewport) {
      const isShortLandscape = typeof window !== 'undefined' && window.innerHeight <= 520 && window.innerWidth > window.innerHeight
      if (isShortLandscape) {
        engine.setViewportInsets({
          left: leftOpen || histLeftDrawer ? 260 : 0,
          right: rightOpen || histRightDrawer ? 260 : 0,
          bottom: tourState?.active ? 68 : histActive ? 64 : 0,
        })
      } else {
        const sheetPx = leftOpen || rightOpen ? (sheetExpanded ? 290 : 155) : histRightDrawer ? 210 : 0
        const tourPx = tourState?.active ? 115 : histActive ? (historyExpanded ? 170 : 54) : 0
        engine.setViewportInsets({ left: 0, right: 0, bottom: Math.max(sheetPx, tourPx) })
      }
    } else {
      const drawerW = isTabletViewport ? 310 : 352
      engine.setViewportInsets({
        left: leftOpen || histLeftDrawer ? drawerW : 0,
        right: rightOpen || histRightDrawer ? drawerW : 0,
        bottom: tourState?.active ? 72 : histActive ? (historyExpanded ? 175 : 52) : 0,
      })
    }
  }, [
    leftOpen,
    rightOpen,
    cleanHud,
    showOpening,
    isMobileViewport,
    isTabletViewport,
    sheetExpanded,
    tourState?.active,
    historyState?.active,
    historyExpanded,
    historyDossierOpen,
    historyScenesOpen,
    historyLegendOpen,
  ])

  // Accessible keyboard shortcuts (Escape closes panels; in Historical Mode Space/[/]/H/I control tour)
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault()
        setShowRenderStats((v) => !v)
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === 'Escape') {
        if (historyDossierOpen) setHistoryDossierOpen(false)
        else if (historyScenesOpen) setHistoryScenesOpen(false)
        else if (historyLegendOpen) setHistoryLegendOpen(false)
        else if (rightOpen) setRightOpen(false)
        else if (leftOpen) setLeftOpen(false)
        return
      }

      if (showOpening || !historyState?.active) return

      if (e.key === ' ') {
        e.preventDefault()
        engineRef.current?.toggleHistoryPlay()
      } else if (e.key === '[') {
        e.preventDefault()
        engineRef.current?.prevHistoryEvent()
      } else if (e.key === ']') {
        e.preventDefault()
        engineRef.current?.nextHistoryEvent()
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault()
        setHudMode((prev) => {
          const next = prev === 'cinematic' ? 'full' : prev === 'full' ? 'clean' : 'cinematic'
          setHistoryExpanded(next === 'full')
          if (next === 'clean') {
            setHistoryScenesOpen(false)
            setHistoryDossierOpen(false)
            setHistoryLegendOpen(false)
          }
          return next
        })
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault()
        setHistoryDossierOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [leftOpen, rightOpen, historyDossierOpen, historyScenesOpen, historyLegendOpen, showOpening, historyState?.active])

  const handleLocationSelected = useCallback(
    (loc) => {
      setSelectedLocation(loc)
      const isTourRunning = engineRef.current?.tour?.isActive?.()
      if (!isTourRunning) {
        setRightTab('dossier')
        setSheetExpanded(false)
        setRightOpen(true)
        if (window.innerWidth <= 1180) {
          setLeftOpen(false)
        }
      }
      visitLocation?.(loc.id)
      setSearchParams({ loc: loc.id }, { replace: true })
    },
    [visitLocation, setSearchParams]
  )

  const handleSecretDiscovered = useCallback((loc) => {
    setDiscoveredIds((prev) => {
      if (prev.has(loc.id)) return prev
      const next = new Set(prev)
      next.add(loc.id)
      return next
    })
    setDiscoveryToast(loc)
    if (discoveryTimerRef.current) clearTimeout(discoveryTimerRef.current)
    discoveryTimerRef.current = setTimeout(() => setDiscoveryToast(null), 4200)
  }, [])

  const handleLocationReveal = useCallback((loc) => {
    setRevealBanner({
      name: loc.name.toUpperCase(),
      subtitle: getLocationRevealSubtitle(loc),
    })
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current)
    revealTimerRef.current = setTimeout(() => setRevealBanner(null), 2800)
  }, [])

  const handleUserInteract = useCallback(() => {
    setHudDimmed(true)
    if (interactTimerRef.current) clearTimeout(interactTimerRef.current)
    interactTimerRef.current = setTimeout(() => setHudDimmed(false), 1100)
  }, [])

  useEffect(() => {
    if (!webglReady || !canvasHostRef.current) return

    let engine = null
    try {
      engine = new KnownWorldEngine(canvasHostRef.current, {
        quality,
        deviceProfile,
        reducedMotion,
        initialSelectedId: selectedLocation?.id || null,
        overlayMode,
        showRegionBorders,
        eraId,
        chronologyStep,
        lightingMode,
        viewMode,
        hudMode,
        displaySettings,
        renderFeatures: chronicle.settings?.renderFeatures || null,
        discoveredIds: Array.from(discoveredIds),
        callbacks: {
          onSelectLocation: handleLocationSelected,
          onDiscover: handleSecretDiscovered,
          onLocationReveal: handleLocationReveal,
          onUserInteract: handleUserInteract,
          onTourStateChange: (nextTourState) => setTourState(nextTourState),
          onHistoryStateChange: (nextHistState) => setHistoryState(nextHistState),
          onFrameUpdate: (frame) => setTelemetry(frame),
          onAutoDowngradeQuality: (currentTier) => {
            // NFR-P-002: Only downgrade automatically when user is on 'auto' quality mode
            setQualityMode((prev) => {
              if (prev !== 'auto') return prev
              if (currentTier === 'ultra') return 'high'
              if (currentTier === 'high') return 'balanced'
              if (currentTier === 'medium') return 'performance'
              return prev
            })
          },
          onContextLost: () => setContextLost(true),
          onContextRestored: () => setContextLost(false),
          onSceneReady: () => setSceneReady(true),
        },
      })
      engineRef.current = engine

      if (initialLocParam) {
        engine.flyToLocation(initialLocParam, true)
      }

      // Preserve active Historical Time Machine state seamlessly when user switches Graphics Quality!
      if (historyRestoreRef.current?.active) {
        const snap = historyRestoreRef.current
        historyRestoreRef.current = null
        engine.enableHistory(snap.eventIndex || 0, {
          mode: snap.mode || 'cinematic-tour',
          autoPlay: Boolean(snap.playing),
        })
      }
    } catch {
      // Graceful fallback: step down to performance quality automatically before giving up
      queueMicrotask(() => {
        if (quality !== 'low') {
          setQualityMode('performance')
        } else {
          setInitError(true)
          setWebglReady(false)
        }
      })
    }

    return () => {
      const prevHist = engine?.getHistoryState?.()
      if (prevHist?.active) {
        historyRestoreRef.current = {
          active: true,
          eventIndex: prevHist.eventIndex,
          mode: prevHist.mode,
          playing: prevHist.playing,
        }
      }
      engine?.dispose()
      engineRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglReady, quality, retryToken])

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion)
  }, [reducedMotion])

  useEffect(() => {
    if (chronicle.settings?.renderFeatures) {
      engineRef.current?.setRenderFeatures?.(chronicle.settings.renderFeatures)
    }
  }, [chronicle.settings?.renderFeatures])

  useEffect(() => {
    const onFsChange = () =>
      setIsFullscreen(Boolean(document.fullscreenElement || document.webkitFullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    document.addEventListener('webkitfullscreenchange', onFsChange)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      document.removeEventListener('webkitfullscreenchange', onFsChange)
      if (discoveryTimerRef.current) clearTimeout(discoveryTimerRef.current)
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current)
      if (interactTimerRef.current) clearTimeout(interactTimerRef.current)
    }
  }, [])

  // P1 Audio Integration: Era music crossfade, biome/weather ambience & timelapse ANIMATION_RUNNING SFX
  const lastSfxKeyRef = useRef(null)
  useEffect(() => {
    if (showOpening) return
    if (historyState?.active && historyState?.currentEvent) {
      const ev = historyState.currentEvent
      soundMixer.playMusicForEra(ev.eraId)
      const isDoom = ev.id?.startsWith('doom-')
      const hasDragons = (ev.dragons?.length || 0) > 0
      const hasBattle = (ev.battleMarkers?.length || 0) > 0
      soundMixer.playAmbienceForContext({
        weather: telemetry.weatherType,
        regionId: ev.locationId,
        isFire: isDoom,
        isBattle: hasBattle,
        isNight: lightingMode === 'night',
      })
      if (historyState.phase === 'ANIMATION_RUNNING') {
        const sfxToken = `${ev.id}-anim`
        if (lastSfxKeyRef.current !== sfxToken) {
          lastSfxKeyRef.current = sfxToken
          if (isDoom) soundMixer.playEventSfx('fire-whoosh')
          else if (hasDragons) soundMixer.playEventSfx('dragon-roar')
          else if (hasBattle) soundMixer.playEventSfx('horn')
          else if ((ev.armies?.length || 0) > 0) soundMixer.playEventSfx('army-march')
          else soundMixer.playEventSfx('throne-chime')
        }
      }
    } else {
      soundMixer.playAmbienceForContext({
        weather: telemetry.weatherType,
        regionId: selectedLocation?.id || null,
        isNight: lightingMode === 'night',
      })
    }
  }, [
    showOpening,
    historyState?.active,
    historyState?.currentEvent,
    historyState?.phase,
    telemetry.weatherType,
    selectedLocation?.id,
    lightingMode,
  ])

  useEffect(() => {
    return () => {
      soundMixer.stopMusic(0.4)
      soundMixer.stopAmbience(0.4)
    }
  }, [])

  const tourActive = Boolean(tourState?.active)

  const handleEnterWorld = () => {
    soundEngine.playTransition?.()
    setShowOpening(false)
    engineRef.current?.enterFreeExploration()
    engineRef.current?.flyToCoords({ lat: 18, lon: -12, distance: isMobileViewport ? 116 : 126, tilt: 0.08, yaw: 0 })
  }

  const handleStartFullTour = () => {
    soundEngine.playTransition?.()
    setShowOpening(false)
    setHistoryExpanded(false)
    setHistoryScenesOpen(false)
    setHistoryDossierOpen(false)
    setHistoryLegendOpen(false)
    if (window.innerWidth < 1100) {
      setLeftOpen(false)
      setRightOpen(false)
    }
    engineRef.current?.startFullTour(0)
  }

  const handleEnableHistory = () => {
    soundEngine.playClick?.()
    if (tourActive) engineRef.current?.exitTour()
    engineRef.current?.enableHistory()
    setHudMode('full')
    setHistoryExpanded(true)
    setLeftOpen(false)
    setRightOpen(false)
  }

  const handleStartCinematicHistoricalTour = () => {
    soundEngine.playTransition?.()
    setShowOpening(false)
    if (tourActive) engineRef.current?.exitTour()
    setLeftOpen(false)
    setRightOpen(false)
    // Default to non-obstructive Cinematic HUD & auto-collapse timeline into sleek compact playback bar!
    setHudMode('cinematic')
    setHistoryExpanded(false)
    setHistoryScenesOpen(false)
    setHistoryDossierOpen(false)
    setHistoryLegendOpen(false)
    engineRef.current?.startCinematicHistoryTour(0)
  }

  const handleResumeCinematicHistoricalTour = () => {
    soundEngine.playTransition?.()
    engineRef.current?.resumeCinematicHistoryTour()
  }

  const handleDisableHistory = () => {
    soundEngine.playClick?.()
    engineRef.current?.disableHistory()
    setHudMode('full')
    setHistoryExpanded(false)
    setHistoryScenesOpen(false)
    setHistoryDossierOpen(false)
    setHistoryLegendOpen(false)
  }

  const handleCycleHudMode = () => {
    soundEngine.playClick?.()
    if (historyState?.active) {
      setHudMode((prev) => {
        const next = prev === 'cinematic' ? 'full' : prev === 'full' ? 'clean' : 'cinematic'
        setHistoryExpanded(next === 'full')
        if (next === 'clean') {
          setHistoryScenesOpen(false)
          setHistoryDossierOpen(false)
          setHistoryLegendOpen(false)
        }
        return next
      })
    } else {
      setHudMode((prev) => (prev === 'clean' ? 'full' : 'clean'))
    }
  }

  const handleRestoreHudFromClean = () => {
    soundEngine.playClick?.()
    if (historyState?.active) {
      setHudMode('cinematic')
      setHistoryExpanded(false)
    } else {
      setHudMode('full')
    }
  }

  const handleToggleHistoryTopBar = () => {
    soundEngine.playClick?.()
    if (!historyState?.active) {
      handleEnableHistory()
    } else {
      setHistoryExpanded((v) => {
        const next = !v
        setHudMode(next ? 'full' : 'cinematic')
        return next
      })
    }
  }

  const handleFreeExplore = () => {
    soundEngine.playClick?.()
    engineRef.current?.enterFreeExploration()
  }

  const handleQuickDive = (locId) => {
    soundEngine.playTransition?.()
    setShowOpening(false)
    const loc = KNOWN_WORLD_LOCATIONS.find((l) => l.id === locId)
    if (loc) handleLocationSelected(loc)
    engineRef.current?.flyToLocation(locId, true)
  }

  const handleSelectContinent = (c) => {
    soundEngine.playClick?.()
    setFocusedRegionId(null)
    engineRef.current?.clearRegionalFocus?.()
    engineRef.current?.flyToCoords({ lat: c.lat, lon: c.lon, distance: c.distance, tilt: c.tilt, yaw: 0 })
    if (window.innerWidth < 768) setLeftOpen(false)
  }

  const handleSelectRegion = (reg) => {
    soundEngine.playClick?.()
    setFocusedRegionId(reg.id)
    engineRef.current?.focusRegion?.(reg.id, true)
    if (window.innerWidth < 768) setLeftOpen(false)
  }

  const handleToggleRegionalFocus = () => {
    soundEngine.playClick?.()
    if (focusedRegionId) {
      setFocusedRegionId(null)
      engineRef.current?.clearRegionalFocus?.()
    } else if (telemetry.regionId) {
      setFocusedRegionId(telemetry.regionId)
      engineRef.current?.focusRegion?.(telemetry.regionId, true)
    }
  }

  const handleToggleRegionBorders = () => {
    soundEngine.playClick?.()
    setShowRegionBorders((prev) => {
      const next = !prev
      engineRef.current?.setShowRegionBorders?.(next)
      return next
    })
  }

  const handleZoomToLevel = (lvl) => {
    soundEngine.playClick?.()
    if (lvl === 1) {
      setFocusedRegionId(null)
      engineRef.current?.clearRegionalFocus?.()
    }
    engineRef.current?.flyToZoomLevel?.(lvl)
  }

  const handleSelectLocationFromList = (loc) => {
    soundEngine.playClick?.()
    engineRef.current?.enterFreeExploration()
    handleLocationSelected(loc)
    engineRef.current?.flyToLocation(loc.id, true)
    if (window.innerWidth < 1180) setLeftOpen(false)
  }

  const handleFollowRiver = (riverId) => {
    soundEngine.playTransition?.()
    engineRef.current?.followRiver(riverId)
    if (window.innerWidth < 900) {
      setLeftOpen(false)
      setRightOpen(false)
    }
  }

  const handleFollowRoad = (roadId) => {
    soundEngine.playTransition?.()
    engineRef.current?.followRoad(roadId)
    if (window.innerWidth < 900) {
      setLeftOpen(false)
      setRightOpen(false)
    }
  }

  const handleExploreLocation = (locId) => {
    soundEngine.playTransition?.()
    engineRef.current?.flyToLocation(locId, true)
    if (window.innerWidth < 768) setRightOpen(false)
  }

  const handleReturnContinent = (continentName) => {
    soundEngine.playClick?.()
    const c =
      WORLD_CONTINENTS.find((x) => x.name.toLowerCase() === String(continentName).toLowerCase()) ||
      WORLD_CONTINENTS[1]
    engineRef.current?.flyToCoords({ lat: c.lat, lon: c.lon, distance: c.distance, tilt: c.tilt, yaw: 0 })
  }

  const handleReturnWorld = () => {
    soundEngine.playClick?.()
    setFocusedRegionId(null)
    engineRef.current?.clearRegionalFocus?.()
    engineRef.current?.resetCamera()
  }

  const handleChangeOverlay = (mode) => {
    soundEngine.playClick?.()
    setOverlayMode(mode)
    engineRef.current?.setOverlayMode(mode, eraId, chronologyStep)
  }

  const handleChangeEra = (nextEra) => {
    soundEngine.playClick?.()
    setEraId(nextEra)
    engineRef.current?.setEra(nextEra)
  }

  const handleChangeChronology = (step) => {
    setChronologyStep(step)
    engineRef.current?.setChronologyStep(step)
  }

  const handleCycleLighting = (mode) => {
    soundEngine.playClick?.()
    setLightingMode(mode)
    engineRef.current?.setLightingMode(mode)
  }

  const handleChangeViewMode = (mode) => {
    soundEngine.playClick?.()
    setViewMode(mode)
    engineRef.current?.setViewMode(mode)
  }

  const handleChangeDisplaySettings = (patch) => {
    setDisplaySettings((prev) => {
      const next = { ...prev, ...patch }
      engineRef.current?.setDisplaySettings(next)
      return next
    })
  }

  const handleResetDisplaySettings = () => {
    soundEngine.playClick?.()
    const defaults = { ...DEFAULT_DISPLAY_SETTINGS }
    setDisplaySettings(defaults)
    engineRef.current?.setDisplaySettings(defaults)
  }

  const handleToggleTour = () => {
    soundEngine.playClick?.()
    if (tourActive) {
      engineRef.current?.exitTour()
    } else {
      handleStartFullTour()
    }
  }

  const handleToggleFullscreen = async () => {
    soundEngine.playClick?.()
    try {
      const el = rootRef.current
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (el?.requestFullscreen) await el.requestFullscreen()
        else if (el?.webkitRequestFullscreen) el.webkitRequestFullscreen()
      } else {
        if (document.exitFullscreen) await document.exitFullscreen()
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen()
      }
    } catch {
      // ignore unsupported fullscreen errors on iOS Safari
    }
  }

  const handleRetrySafeLowMode = () => {
    setInitError(false)
    setContextLost(false)
    setQualityMode('performance')
    setWebglReady(true)
    setRetryToken((n) => n + 1)
  }

  if (!webglReady) {
    return (
      <div className="kw-root">
        <div className="kw-fallback">
          <h1 className="chronicle-title">The Known World (3D)</h1>
          <p className="chronicle-subtitle">
            {initError
              ? 'This device ran out of graphics memory for the 3D relief engine. You can retry in Low-Detail Safe Mode or explore all regions on the Classic 2D Maester’s Map.'
              : 'WebGL hardware acceleration is unavailable in this browser. Explore every stronghold, house, and road on the Classic 2D Maester’s Map.'}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {initError && (
              <button type="button" className="btn-forged" onClick={handleRetrySafeLowMode}>
                <RefreshCw size={15} /> Retry Low-Detail 3D Mode
              </button>
            )}
            <button type="button" className="btn-forged" onClick={() => navigateRealm('/map')}>
              <Map size={15} /> Open Classic 2D Map
            </button>
            <button type="button" className="btn-oath" onClick={() => navigateRealm('/realm')}>
              <ArrowLeft size={15} /> Return to Realm
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={rootRef}
      className={`kw-root ${isMobileViewport ? 'kw-root--mobile' : ''} ${isTabletViewport ? 'kw-root--tablet' : ''} ${historyState?.active ? 'kw-root--history' : ''} ${!isMobileViewport && leftOpen ? 'kw-root--left-open' : ''} ${!isMobileViewport && rightOpen ? 'kw-root--right-open' : ''}`}
    >
      {/* Live Full-Screen Flat 3D Geographical Map Canvas (TR-10: 0.6s fade-in after compileAsync + 128px textures) */}
      <div
        ref={canvasHostRef}
        className="kw-viewport"
        aria-label="Interactive Flat 3D Known World Geographical Map"
        style={{
          opacity: sceneReady ? 1 : 0,
          transition: reducedMotion ? 'none' : 'opacity 0.6s ease',
        }}
      />

      {/* Graceful WebGL Context Loss Recovery Overlay */}
      {contextLost && (
        <div className="kw-context-lost" role="alert">
          <div className="kw-context-card">
            <AlertTriangle size={24} color="var(--gold-bright)" />
            <h3>3D Graphics Context Paused</h3>
            <p>
              Your device temporarily paused WebGL graphics. Switch to Low-Detail Safe Mode for mobile stability or open the Classic 2D Map.
            </p>
            <div className="kw-context-actions">
              <button type="button" className="btn-forged" onClick={handleRetrySafeLowMode}>
                <RefreshCw size={14} /> Reload Low-Detail 3D
              </button>
              <button type="button" className="btn-oath" onClick={() => navigateRealm('/map')}>
                <Map size={14} /> Classic 2D Map
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Projected Screen-Space Geographical Labels, Smart Clusters & Collision Leader Stems */}
      {!showOpening && !cleanHud && (
        <div className="kw-labels-layer">
          {/* Delicate leader stems linking offset labels back to their exact 3D geographical coordinates */}
          <svg className="kw-label-leaders" aria-hidden="true">
            {(telemetry.labels || []).map((lbl) =>
              typeof lbl.anchorX === 'number' && typeof lbl.anchorY === 'number' ? (
                <g key={`stem-${lbl.id}`} opacity={lbl.opacity ?? 0.85}>
                  <line
                    x1={lbl.anchorX}
                    y1={lbl.anchorY}
                    x2={lbl.x}
                    y2={lbl.y - 4}
                    stroke="rgba(218, 184, 96, 0.58)"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <circle cx={lbl.anchorX} cy={lbl.anchorY} r="2.4" fill="rgba(232, 198, 108, 0.88)" />
                </g>
              ) : null
            )}
          </svg>

          {(telemetry.labels || []).map((lbl) => {
            if (lbl.kind === 'sea') {
              return (
                <span
                  key={lbl.id}
                  className="kw-label kw-label--sea"
                  style={{
                    left: `${lbl.x}px`,
                    top: `${lbl.y}px`,
                    opacity: lbl.opacity ?? 0.72,
                  }}
                >
                  {lbl.name}
                </span>
              )
            }
            if (lbl.kind === 'continent') {
              return (
                <button
                  key={lbl.id}
                  type="button"
                  className="kw-label kw-label--continent"
                  style={{
                    left: `${lbl.x}px`,
                    top: `${lbl.y}px`,
                    opacity: lbl.opacity ?? 0.78,
                  }}
                  onClick={() => {
                    soundEngine.playClick?.()
                    engineRef.current?.flyToCoords({
                      lat: lbl.lat,
                      lon: lbl.lon,
                      distance: lbl.expandDistance || 88,
                      tilt: 0.16,
                      yaw: 0,
                    })
                  }}
                >
                  {lbl.name}
                </button>
              )
            }
            if (lbl.kind === 'region') {
              return (
                <button
                  key={lbl.id}
                  type="button"
                  className={`kw-label kw-label--region ${lbl.focusedRegion ? 'focused' : ''}`}
                  style={{
                    left: `${lbl.x}px`,
                    top: `${lbl.y}px`,
                    opacity: lbl.opacity ?? 0.8,
                  }}
                  onClick={() => {
                    soundEngine.playClick?.()
                    if (lbl.regionId) {
                      setFocusedRegionId(lbl.regionId)
                      engineRef.current?.focusRegion?.(lbl.regionId, true)
                    }
                  }}
                >
                  {lbl.name}
                </button>
              )
            }
            if (lbl.kind === 'cluster') {
              return (
                <button
                  key={lbl.id}
                  type="button"
                  className={`kw-label kw-label--cluster ${lbl.focusedRegion ? 'focused' : ''}`}
                  style={{
                    left: `${lbl.x}px`,
                    top: `${lbl.y}px`,
                    opacity: lbl.opacity ?? 0.94,
                  }}
                  title={`Expand ${lbl.count} locations in ${lbl.name}`}
                  onClick={() => {
                    soundEngine.playTransition?.()
                    if (lbl.regionId) {
                      setFocusedRegionId(lbl.regionId)
                      engineRef.current?.focusRegion?.(lbl.regionId, false)
                    }
                    engineRef.current?.expandCluster?.(lbl)
                  }}
                >
                  <span className="kw-cluster-count">+{lbl.count}</span>
                  <span className="kw-cluster-name">{lbl.name}</span>
                </button>
              )
            }
            return (
              <button
                key={lbl.id}
                type="button"
                className={`kw-label kw-label--landmark ${lbl.kind === 'child' ? 'kw-label--child' : ''} ${lbl.kind === 'secret' ? 'kw-label--secret' : ''} ${lbl.selected ? 'selected' : ''} ${lbl.sceneFocus ? 'kw-label--focus' : ''} ${lbl.focusedRegion ? 'kw-label--in-region' : ''} ${lbl.sublabel ? 'kw-label--with-sub' : ''}`}
                style={{
                  left: `${lbl.x}px`,
                  top: `${lbl.y}px`,
                  opacity: lbl.opacity ?? 1,
                  '--lbl-scale': lbl.scale ?? 1,
                }}
                onClick={() => {
                  soundEngine.playClick?.()
                  engineRef.current?.selectLocation(lbl.id, true)
                }}
              >
                <span className="kw-label-main">
                  <span className="kw-label-dot" aria-hidden="true" />
                  <span>{lbl.name}</span>
                </span>
                {lbl.sublabel && <span className="kw-label-sub">{lbl.sublabel}</span>}
              </button>
            )
          })}
        </div>
      )}

      {/* Google Earth-Style Multi-Scale Breadcrumb, Scale Stepper & Regional Focus Bar */}
      {!showOpening && !cleanHud && !tourActive && !historyState?.active && (
        <nav className="kw-geo-nav" aria-label="Multi-Scale Geographical Navigation">
          <div className="kw-geo-crumbs">
            <button
              type="button"
              className={`kw-crumb-btn ${(telemetry.zoomMeta?.level || 1) === 1 ? 'active' : ''}`}
              onClick={handleReturnWorld}
              title="Return to Level 1 Continental Overview"
            >
              <Globe size={11} />
              <span>Known World</span>
            </button>

            {(telemetry.zoomMeta?.level || 1) >= 2 && telemetry.continentName && (
              <>
                <ChevronRight size={11} className="kw-crumb-sep" aria-hidden="true" />
                <button
                  type="button"
                  className="kw-crumb-btn"
                  onClick={() => handleReturnContinent(telemetry.continentName)}
                  title={`Overview of ${telemetry.continentName}`}
                >
                  <span>{telemetry.continentName}</span>
                </button>
              </>
            )}

            {(telemetry.zoomMeta?.level || 1) >= 2 && telemetry.regionId && telemetry.regionName !== 'Open Seas' && (
              <>
                <ChevronRight size={11} className="kw-crumb-sep" aria-hidden="true" />
                <button
                  type="button"
                  className={`kw-crumb-btn ${focusedRegionId === telemetry.regionId ? 'active' : ''}`}
                  onClick={() => {
                    soundEngine.playClick?.()
                    setFocusedRegionId(telemetry.regionId)
                    engineRef.current?.focusRegion?.(telemetry.regionId, true)
                  }}
                  title={`Focus on ${telemetry.regionName}`}
                >
                  <span>{telemetry.regionName}</span>
                </button>
              </>
            )}

            {(telemetry.zoomMeta?.level || 1) >= 3 && selectedLocation && (
              <>
                <ChevronRight size={11} className="kw-crumb-sep" aria-hidden="true" />
                <button
                  type="button"
                  className="kw-crumb-btn active"
                  onClick={() => handleExploreLocation(selectedLocation.id)}
                  title={`Focus camera on ${selectedLocation.name}`}
                >
                  <span>{selectedLocation.name}</span>
                </button>
              </>
            )}
          </div>

          <div className="kw-geo-tools">
            {!isMobileViewport && (
              <div className="kw-scale-steps" role="group" aria-label="Multi-scale zoom levels">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`kw-scale-step ${(telemetry.zoomMeta?.level || 1) === lvl ? 'active' : ''}`}
                    onClick={() => handleZoomToLevel(lvl)}
                    title={
                      lvl === 1
                        ? 'L1 Continental Overview'
                        : lvl === 2
                          ? 'L2 Regional View'
                          : lvl === 3
                            ? 'L3 Settlement View'
                            : lvl === 4
                              ? 'L4 Landmark View'
                              : 'L5 Close Inspection'
                    }
                  >
                    L{lvl}
                  </button>
                ))}
              </div>
            )}

            {(telemetry.regionId || focusedRegionId) && (
              <button
                type="button"
                className={`kw-geo-pill ${focusedRegionId ? 'active' : ''}`}
                onClick={handleToggleRegionalFocus}
                title={focusedRegionId ? 'Exit Regional Focus (keep free exploration)' : `Focus on ${telemetry.regionName}`}
              >
                {focusedRegionId ? <X size={11} /> : <Crosshair size={11} />}
                <span>{focusedRegionId ? 'Exit Focus' : 'Focus Region'}</span>
              </button>
            )}

            <button
              type="button"
              className={`kw-geo-pill ${showRegionBorders ? 'active' : ''}`}
              onClick={handleToggleRegionBorders}
              title="Toggle optional regional boundary outlines"
              aria-pressed={showRegionBorders}
            >
              <Layers size={11} />
              <span>Borders</span>
            </button>
          </div>
        </nav>
      )}

      {/* Prestige Cinematic Location Reveal Title (Non-Blocking) */}
      {revealBanner && (
        <div key={revealBanner.name} className="kw-reveal-banner" role="status" aria-live="polite">
          <div className="kw-reveal-rule" aria-hidden="true" />
          <strong>{revealBanner.name}</strong>
          <span>{revealBanner.subtitle}</span>
        </div>
      )}

      {/* Secret Landmark Discovery Toast */}
      {discoveryToast && (
        <div className="kw-discovery-banner" role="status">
          <span>HIDDEN LANDMARK DISCOVERED</span>
          <strong>{discoveryToast.name}</strong>
        </div>
      )}

      {/* Opening Cinematic Reveal Over the Flat Relief Map */}
      {showOpening && (
        <OpeningSequence
          onEnter={handleEnterWorld}
          onStartFullTour={handleStartFullTour}
          onStartHistoricalTour={handleStartCinematicHistoricalTour}
          onQuickDive={handleQuickDive}
        />
      )}

      {/* Dedicated Adaptive Mobile HUD (<= 768px) vs Desktop/Tablet Top & Bottom Bars */}
      {!showOpening && isMobileViewport && (
        <MobileHud
          zoomMeta={telemetry.zoomMeta}
          selectedLocation={selectedLocation}
          discoveredIds={discoveredIds}
          tourActive={tourActive}
          historyActive={Boolean(historyState?.active)}
          leftOpen={leftOpen}
          rightOpen={rightOpen}
          rightTab={rightTab}
          hudMode={hudMode}
          cleanHud={cleanHud}
          dimmed={hudDimmed}
          isFullscreen={isFullscreen}
          supportsFullscreen={deviceProfile.supportsFullscreen}
          onExit={() => navigateRealm('/map')}
          onCycleHudMode={handleCycleHudMode}
          onToggleCleanHud={handleCycleHudMode}
          onToggleHistory={handleToggleHistoryTopBar}
          onToggleFullscreen={handleToggleFullscreen}
          onToggleTour={handleToggleTour}
          onOpenAtlas={() => {
            soundEngine.playClick?.()
            setSheetExpanded(false)
            setRightOpen(false)
            setLeftOpen((v) => !v)
          }}
          onOpenDossier={() => {
            soundEngine.playClick?.()
            setSheetExpanded(false)
            setLeftOpen(false)
            setRightTab('dossier')
            setRightOpen((v) => (rightTab === 'dossier' ? !v : true))
          }}
          onOpenLayers={() => {
            soundEngine.playClick?.()
            setSheetExpanded(false)
            setLeftOpen(false)
            setRightTab('layers')
            setRightOpen((v) => (rightTab === 'layers' ? !v : true))
          }}
          onSelectSearchLocation={handleSelectLocationFromList}
          explore360={Boolean(telemetry.explore360)}
          orbitActive={Boolean(telemetry.orbitActive)}
          onToggleExplore360={() => {
            soundEngine.playClick?.()
            engineRef.current?.toggleExplore360Mode()
          }}
          onToggleOrbit={() => {
            soundEngine.playClick?.()
            engineRef.current?.toggleArchitecturalOrbit()
          }}
          onRotateLeft={() => engineRef.current?.rotateLeft()}
          onRotateRight={() => engineRef.current?.rotateRight()}
          onZoomIn={() => engineRef.current?.zoomIn()}
          onZoomOut={() => engineRef.current?.zoomOut()}
          onResetNorth={() => engineRef.current?.resetNorth()}
          onReturnWorld={handleReturnWorld}
        />
      )}

      {!showOpening && !isMobileViewport && (
        <WorldTopBar
          zoomMeta={telemetry.zoomMeta}
          leftOpen={leftOpen}
          rightOpen={rightOpen}
          hudMode={hudMode}
          cleanHud={cleanHud}
          tourActive={tourActive}
          historyActive={Boolean(historyState?.active || historyExpanded)}
          lightingMode={lightingMode}
          isFullscreen={isFullscreen}
          supportsFullscreen={deviceProfile.supportsFullscreen}
          onExit={() => navigateRealm('/map')}
          onToggleLeft={() => {
            soundEngine.playClick?.()
            setLeftOpen((v) => {
              const next = !v
              if (next && isTabletViewport) setRightOpen(false)
              return next
            })
          }}
          onToggleRight={() => {
            soundEngine.playClick?.()
            setRightOpen((v) => {
              const next = !v
              if (next && isTabletViewport) setLeftOpen(false)
              return next
            })
          }}
          onCycleHudMode={handleCycleHudMode}
          onToggleCleanHud={handleCycleHudMode}
          onToggleTour={handleToggleTour}
          onToggleHistory={handleToggleHistoryTopBar}
          onCycleLighting={handleCycleLighting}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* Complete 9-Chapter Tour & Follow-the-River / Follow-the-Road Director Bar */}
      {!showOpening && !cleanHud && (
        <TourControlBar
          tourState={tourState}
          onPause={() => engineRef.current?.pauseTour()}
          onResume={() => engineRef.current?.resumeTour()}
          onPrev={() => engineRef.current?.prevTourStop()}
          onNext={() => engineRef.current?.nextTourStop()}
          onSkipChapter={() => engineRef.current?.skipTourChapter()}
          onRestartChapter={() => engineRef.current?.restartTourChapter()}
          onRestartTour={() => engineRef.current?.restartTour()}
          onJumpChapter={(chId) => engineRef.current?.jumpToTourChapter(chId)}
          onSetPace={(paceId) => engineRef.current?.setTourPace(paceId)}
          onFreeExplore={handleFreeExplore}
        />
      )}

      {/* Historical Time Machine: Corner Event Caption (present in ALL 3 HUD modes, minimal in Clean View) */}
      {!showOpening && (
        <HistoricalTitleCard
          historyState={historyState}
          hudMode={hudMode}
          dossierOpen={historyDossierOpen}
          isMobile={isMobileViewport}
          tourActive={tourActive}
          onResumeCinematicTour={handleResumeCinematicHistoricalTour}
          onToggleDossier={() => {
            soundEngine.playClick?.()
            setHistoryDossierOpen((v) => {
              const next = !v
              if (next) {
                setHistoryLegendOpen(false)
                setRightOpen(false)
                if (isMobileViewport) setHistoryScenesOpen(false)
              }
              return next
            })
          }}
          onRestoreHud={handleRestoreHudFromClean}
        />
      )}

      {/* Historical Time Machine Additive Timeline, Scene List, Event Details Drawer & Legend */}
      {!showOpening && !cleanHud && (
        <>
          <HistoricalTimeline
            historyState={historyState}
            hudMode={hudMode}
            qualityMode={qualityMode}
            expanded={historyExpanded}
            scenesOpen={historyScenesOpen}
            dossierOpen={historyDossierOpen}
            legendOpen={historyLegendOpen}
            isMobile={isMobileViewport}
            hideLauncher={isMobileViewport && (leftOpen || rightOpen)}
            tourActive={tourActive}
            onToggleExpanded={(next) => {
              soundEngine.playClick?.()
              setHistoryExpanded(next)
              if (historyState?.active) {
                setHudMode(next ? 'full' : 'cinematic')
              }
              if (!next) {
                setHistoryLegendOpen(false)
              }
            }}
            onEnableHistory={handleEnableHistory}
            onStartCinematicTour={handleStartCinematicHistoricalTour}
            onResumeCinematicTour={handleResumeCinematicHistoricalTour}
            onDisableHistory={handleDisableHistory}
            onSelectEra={(nextEraId) => {
              soundEngine.playClick?.()
              engineRef.current?.selectHistoryEra(nextEraId)
            }}
            onSelectEventIndex={(idx) => {
              engineRef.current?.selectHistoryEventIndex(idx)
            }}
            onTogglePlay={() => {
              soundEngine.playClick?.()
              const wasPlaying = Boolean(historyState?.playing)
              engineRef.current?.toggleHistoryPlay()
              // Auto-collapse expanded dock into compact floating bar when starting playback on mobile or Cinematic Tour!
              if (!wasPlaying && historyExpanded && (isMobileViewport || historyState?.mode === 'cinematic-tour')) {
                setHistoryExpanded(false)
                setHudMode('cinematic')
              }
            }}
            onPrevEvent={() => {
              soundEngine.playClick?.()
              engineRef.current?.prevHistoryEvent()
            }}
            onNextEvent={() => {
              soundEngine.playClick?.()
              engineRef.current?.nextHistoryEvent()
            }}
            onChangeSpeed={(sp) => {
              soundEngine.playClick?.()
              engineRef.current?.setHistorySpeed(sp)
            }}
            onChangeQuality={(q) => {
              soundEngine.playClick?.()
              setQualityMode(q)
            }}
            onUpdateSettings={(patch) => {
              soundEngine.playClick?.()
              engineRef.current?.updateHistorySettings(patch)
            }}
            onChangeMode={(m) => {
              soundEngine.playClick?.()
              engineRef.current?.setHistoryMode(m)
              if (m === 'cinematic-tour' && historyState?.playing) {
                setHistoryExpanded(false)
                setHudMode('cinematic')
              }
            }}
            onFlyToScene={() => {
              soundEngine.playTransition?.()
              engineRef.current?.flyToCurrentHistoryScene()
            }}
            onToggleScenes={() => {
              soundEngine.playClick?.()
              setHistoryScenesOpen((v) => {
                const next = !v
                if (next && isMobileViewport) {
                  setHistoryDossierOpen(false)
                  setHistoryLegendOpen(false)
                }
                if (next) setLeftOpen(false)
                return next
              })
            }}
            onToggleDossier={() => {
              soundEngine.playClick?.()
              setHistoryDossierOpen((v) => {
                const next = !v
                if (next) {
                  setHistoryLegendOpen(false)
                  setRightOpen(false)
                  if (isMobileViewport) setHistoryScenesOpen(false)
                }
                return next
              })
            }}
            onToggleLegend={() => {
              soundEngine.playClick?.()
              setHistoryLegendOpen((v) => {
                const next = !v
                if (next) {
                  setHistoryDossierOpen(false)
                  setRightOpen(false)
                  if (isMobileViewport) setHistoryScenesOpen(false)
                }
                return next
              })
            }}
          />

          <HistoricalSceneList
            open={Boolean(historyState?.active) && historyScenesOpen && !tourActive}
            activeEventId={historyState?.currentEvent?.id || null}
            isMobile={isMobileViewport}
            onClose={() => setHistoryScenesOpen(false)}
            onSelectEvent={(idx) => {
              soundEngine.playClick?.()
              engineRef.current?.selectHistoryEventIndex(idx)
              if (isMobileViewport) setHistoryScenesOpen(false)
            }}
            onSelectAndFly={(idx) => {
              soundEngine.playTransition?.()
              engineRef.current?.selectHistoryEventIndex(idx)
              engineRef.current?.flyToCurrentHistoryScene()
              if (isMobileViewport) setHistoryScenesOpen(false)
            }}
          />

          <HistoricalEventDossier
            open={Boolean(historyState?.active) && historyDossierOpen && !tourActive}
            event={historyState?.currentEvent || null}
            worldState={historyState?.worldState || null}
            playing={Boolean(historyState?.playing)}
            isMobile={isMobileViewport}
            onClose={() => setHistoryDossierOpen(false)}
            onFlyToScene={() => {
              soundEngine.playTransition?.()
              engineRef.current?.flyToCurrentHistoryScene()
              if (isMobileViewport) setHistoryDossierOpen(false)
            }}
          />

          <HistoricalLegend
            open={Boolean(historyState?.active) && historyLegendOpen && !tourActive}
            event={historyState?.currentEvent || null}
            isMobile={isMobileViewport}
            onClose={() => setHistoryLegendOpen(false)}
          />
        </>
      )}

      {/* Collapsible Left Explorer (Desktop Drawer / Mobile Slide-Up Sheet) */}
      {!showOpening && !cleanHud && (
        <WorldSidebarLeft
          open={leftOpen}
          selectedId={selectedLocation?.id || null}
          discoveredIds={discoveredIds}
          tourActive={tourActive}
          isMobile={isMobileViewport}
          sheetExpanded={sheetExpanded}
          onToggleSheetExpand={() => setSheetExpanded((v) => !v)}
          onClose={() => setLeftOpen(false)}
          onSelectContinent={handleSelectContinent}
          onSelectRegion={handleSelectRegion}
          onSelectLocation={handleSelectLocationFromList}
          onFollowRiver={handleFollowRiver}
          onFollowRoad={handleFollowRoad}
          onStartFullTour={handleStartFullTour}
          onFreeExplore={handleFreeExplore}
        />
      )}

      {/* Collapsible Right Dossier, Layers & Chronology Panel (Desktop Drawer / Mobile Slide-Up Sheet) */}
      {!showOpening && !cleanHud && (
        <WorldDossierPanel
          open={rightOpen}
          activeTab={rightTab}
          onChangeTab={setRightTab}
          isMobile={isMobileViewport}
          sheetExpanded={sheetExpanded}
          onToggleSheetExpand={() => setSheetExpanded((v) => !v)}
          deviceProfile={deviceProfile}
          selectedLocation={selectedLocation}
          overlayMode={overlayMode}
          eraId={eraId}
          chronologyStep={chronologyStep}
          quality={qualityMode}
          effectiveQuality={quality}
          lightingMode={lightingMode}
          viewMode={viewMode}
          displaySettings={displaySettings}
          onClose={() => setRightOpen(false)}
          onSelectLocation={handleSelectLocationFromList}
          onExploreLocation={handleExploreLocation}
          onReturnPrevious={() => {
            soundEngine.playClick?.()
            engineRef.current?.returnToPreviousView()
          }}
          onReturnContinent={handleReturnContinent}
          onReturnWorld={handleReturnWorld}
          onChangeOverlay={handleChangeOverlay}
          onChangeEra={handleChangeEra}
          onChangeChronology={handleChangeChronology}
          onChangeQuality={(q) => {
            soundEngine.playClick?.()
            setQualityMode(q)
          }}
          onChangeLighting={handleCycleLighting}
          onChangeViewMode={handleChangeViewMode}
          onChangeDisplaySettings={handleChangeDisplaySettings}
          onResetDisplaySettings={handleResetDisplaySettings}
          onOpenClassicMap={() => navigateRealm('/map')}
          onOpenHouse={(houseId) => navigateRealm(`/houses/${houseId}`)}
        />
      )}

      {/* Desktop / Tablet Bottom Telemetry & Planar Camera Controls (yields in Historical Cinematic HUD for max map visibility) */}
      {!showOpening && !isMobileViewport && !(historyState?.active && hudMode === 'cinematic') && (
        <WorldBottomBar
          telemetry={telemetry}
          cleanHud={cleanHud}
          dimmed={hudDimmed}
          viewMode={viewMode}
          onChangeViewMode={handleChangeViewMode}
          onToggleExplore360={() => {
            soundEngine.playClick?.()
            engineRef.current?.toggleExplore360Mode()
          }}
          onZoomIn={() => engineRef.current?.zoomIn()}
          onZoomOut={() => engineRef.current?.zoomOut()}
          onTiltUp={() => engineRef.current?.tiltUp()}
          onTiltDown={() => engineRef.current?.tiltDown()}
          onRotateLeft={() => engineRef.current?.rotateLeft()}
          onRotateRight={() => engineRef.current?.rotateRight()}
          onToggleOrbit={() => {
            soundEngine.playClick?.()
            engineRef.current?.toggleArchitecturalOrbit()
          }}
          onResetNorth={() => engineRef.current?.resetNorth()}
          onReturnWorld={handleReturnWorld}
        />
      )}
      {/* MS-01 / NFR-O-02 Render Stats Overlay (Ctrl+Shift+D) */}
      {showRenderStats && telemetry.renderStats && (
        <div
          style={{
            position: 'fixed',
            top: 64,
            right: 14,
            zIndex: 60,
            padding: '8px 12px',
            background: 'rgba(8, 12, 18, 0.88)',
            border: '1px solid rgba(201, 168, 76, 0.45)',
            borderRadius: 6,
            color: '#e8dcc0',
            fontFamily: 'monospace',
            fontSize: 11,
            lineHeight: 1.5,
            pointerEvents: 'none',
            minWidth: 230,
          }}
        >
          <div style={{ color: '#e6c26b', fontWeight: 700, marginBottom: 2 }}>
            REALISM TELEMETRY ({telemetry.renderStats.tier?.toUpperCase() || quality.toUpperCase()})
          </div>
          <div>
            Frame p50/p95/p99: {telemetry.renderStats.p50 ?? '-'} / {telemetry.renderStats.p95 ?? '-'} / {telemetry.renderStats.p99 ?? '-'} ms
          </div>
          <div>
            Hitches (&gt;33 / &gt;50ms): {telemetry.renderStats.framesOver33ms ?? 0} / {telemetry.renderStats.framesOver50ms ?? 0} (max {telemetry.renderStats.longestFrameMs ?? 0}ms)
          </div>
          <div>
            Calls: {telemetry.renderStats.calls ?? 0} · Tris: {Math.round((telemetry.renderStats.triangles || 0) / 1000)}k · Progs: {telemetry.renderStats.programs ?? 0}
          </div>
          <div>
            Compiles (post-warmup): {telemetry.renderStats.compileCount ?? 0} ({telemetry.renderStats.compileAfterWarmupCount ?? 0})
          </div>
          <div>
            Scale: {telemetry.renderStats.renderScale ?? 1} · DPR: {telemetry.dpr ?? 1} · Heap: {telemetry.renderStats.jsHeapMB != null ? `${telemetry.renderStats.jsHeapMB}MB` : 'n/a'}
          </div>
        </div>
      )}
    </div>
  )
}

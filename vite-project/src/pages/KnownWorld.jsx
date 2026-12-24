import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Map, ArrowLeft, RefreshCw, AlertTriangle } from 'lucide-react'
import { useRealm } from '../systems/RealmContext'
import { soundEngine } from '../systems/sound'
import { WORLD_CONTINENTS } from '../knownWorld/data/knownWorldGeography'
import { KNOWN_WORLD_LOCATIONS, getLocationRevealSubtitle } from '../knownWorld/data/knownWorldLocations'
import { DEFAULT_DISPLAY_SETTINGS } from '../knownWorld/engine/oceanAndAtmosphere'
import { KnownWorldEngine } from '../knownWorld/engine/KnownWorldEngine'
import { detectDeviceProfile } from '../knownWorld/engine/deviceCapabilities'
import OpeningSequence from '../knownWorld/components/OpeningSequence'
import WorldTopBar from '../knownWorld/components/WorldTopBar'
import WorldSidebarLeft from '../knownWorld/components/WorldSidebarLeft'
import WorldDossierPanel from '../knownWorld/components/WorldDossierPanel'
import WorldBottomBar from '../knownWorld/components/WorldBottomBar'
import MobileHud from '../knownWorld/components/MobileHud'
import TourControlBar from '../knownWorld/components/TourControlBar'
import '../knownWorld/KnownWorld.css'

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
  const [quality, setQuality] = useState(() => deviceProfile.recommendedQuality)
  const [lightingMode, setLightingMode] = useState('day')
  const [viewMode, setViewMode] = useState('explore')
  const [displaySettings, setDisplaySettings] = useState(() => ({ ...DEFAULT_DISPLAY_SETTINGS }))
  const [overlayMode, setOverlayMode] = useState('physical')
  const [eraId, setEraId] = useState('five-kings')
  const [chronologyStep, setChronologyStep] = useState(5)
  const [tourState, setTourState] = useState(null)
  const [cleanHud, setCleanHud] = useState(false)
  const [hudDimmed, setHudDimmed] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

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
    zoomMeta: { level: 1, name: 'KNOWN WORLD', label: 'The Entire Known World' },
    regionName: 'The Narrow Sea',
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

  // Keep the 3D camera optical center aligned to the unobstructed map area when panels/sheets are open
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    if (cleanHud || showOpening) {
      engine.setViewportInsets({ left: 0, right: 0, bottom: 0 })
      return
    }
    if (isMobileViewport) {
      const isShortLandscape = typeof window !== 'undefined' && window.innerHeight <= 520 && window.innerWidth > window.innerHeight
      if (isShortLandscape) {
        engine.setViewportInsets({
          left: leftOpen ? 260 : 0,
          right: rightOpen ? 260 : 0,
          bottom: tourState?.active ? 68 : 0,
        })
      } else {
        const sheetPx = leftOpen || rightOpen ? (sheetExpanded ? 340 : 220) : 0
        const tourPx = tourState?.active ? 115 : 0
        engine.setViewportInsets({ left: 0, right: 0, bottom: Math.max(sheetPx, tourPx) })
      }
    } else {
      const drawerW = isTabletViewport ? 310 : 352
      engine.setViewportInsets({
        left: leftOpen ? drawerW : 0,
        right: rightOpen ? drawerW : 0,
        bottom: tourState?.active ? 72 : 0,
      })
    }
  }, [leftOpen, rightOpen, cleanHud, showOpening, isMobileViewport, isTabletViewport, sheetExpanded, tourState?.active])

  // Escape closes open drawers cleanly on desktop/tablet
  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        if (rightOpen) setRightOpen(false)
        else if (leftOpen) setLeftOpen(false)
      }
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [leftOpen, rightOpen])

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
        eraId,
        chronologyStep,
        lightingMode,
        viewMode,
        displaySettings,
        discoveredIds: Array.from(discoveredIds),
        callbacks: {
          onSelectLocation: handleLocationSelected,
          onDiscover: handleSecretDiscovered,
          onLocationReveal: handleLocationReveal,
          onUserInteract: handleUserInteract,
          onTourStateChange: (nextTourState) => setTourState(nextTourState),
          onFrameUpdate: (frame) => setTelemetry(frame),
          onContextLost: () => setContextLost(true),
          onContextRestored: () => setContextLost(false),
        },
      })
      engineRef.current = engine

      if (initialLocParam) {
        engine.flyToLocation(initialLocParam, true)
      }
    } catch {
      // Graceful fallback: step down to low quality automatically before giving up
      queueMicrotask(() => {
        if (quality !== 'low') {
          setQuality('low')
        } else {
          setInitError(true)
          setWebglReady(false)
        }
      })
    }

    return () => {
      engine?.dispose()
      engineRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglReady, quality, retryToken])

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion)
  }, [reducedMotion])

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
    if (window.innerWidth < 1100) {
      setLeftOpen(false)
      setRightOpen(false)
    }
    engineRef.current?.startFullTour(0)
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
    engineRef.current?.flyToCoords({ lat: c.lat, lon: c.lon, distance: c.distance, tilt: c.tilt, yaw: 0 })
    if (window.innerWidth < 768) setLeftOpen(false)
  }

  const handleSelectRegion = (reg) => {
    soundEngine.playClick?.()
    engineRef.current?.flyToCoords({ lat: reg.lat, lon: reg.lon, distance: reg.distance, tilt: 0.42, yaw: 0 })
    if (window.innerWidth < 768) setLeftOpen(false)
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
    setQuality('low')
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
      className={`kw-root ${isMobileViewport ? 'kw-root--mobile' : ''} ${isTabletViewport ? 'kw-root--tablet' : ''}`}
    >
      {/* Live Full-Screen Flat 3D Geographical Map Canvas */}
      <div ref={canvasHostRef} className="kw-viewport" aria-label="Interactive Flat 3D Known World Geographical Map" />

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

      {/* Projected Screen-Space Geographical Labels */}
      {!showOpening && !cleanHud && (
        <div className="kw-labels-layer">
          {(telemetry.labels || []).map((lbl) =>
            lbl.kind === 'sea' ? (
              <span
                key={lbl.id}
                className="kw-label kw-label--sea"
                style={{ left: `${lbl.x}px`, top: `${lbl.y}px` }}
              >
                {lbl.name}
              </span>
            ) : (
              <button
                key={lbl.id}
                type="button"
                className={`kw-label kw-label--landmark ${lbl.kind === 'child' ? 'kw-label--child' : ''} ${lbl.kind === 'secret' ? 'kw-label--secret' : ''} ${lbl.selected ? 'selected' : ''}`}
                style={{ left: `${lbl.x}px`, top: `${lbl.y}px` }}
                onClick={() => {
                  soundEngine.playClick?.()
                  engineRef.current?.selectLocation(lbl.id, true)
                }}
              >
                <span className="kw-label-dot" aria-hidden="true" />
                {lbl.name}
              </button>
            )
          )}
        </div>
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
          leftOpen={leftOpen}
          rightOpen={rightOpen}
          rightTab={rightTab}
          cleanHud={cleanHud}
          dimmed={hudDimmed}
          isFullscreen={isFullscreen}
          supportsFullscreen={deviceProfile.supportsFullscreen}
          onExit={() => navigateRealm('/map')}
          onToggleCleanHud={() => {
            soundEngine.playClick?.()
            setCleanHud((v) => !v)
          }}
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
          cleanHud={cleanHud}
          tourActive={tourActive}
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
          onToggleCleanHud={() => {
            soundEngine.playClick?.()
            setCleanHud((v) => !v)
          }}
          onToggleTour={handleToggleTour}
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
          quality={quality}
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
            setQuality(q)
          }}
          onChangeLighting={handleCycleLighting}
          onChangeViewMode={handleChangeViewMode}
          onChangeDisplaySettings={handleChangeDisplaySettings}
          onResetDisplaySettings={handleResetDisplaySettings}
          onOpenClassicMap={() => navigateRealm('/map')}
          onOpenHouse={(houseId) => navigateRealm(`/houses/${houseId}`)}
        />
      )}

      {/* Desktop / Tablet Bottom Telemetry & Planar Camera Controls */}
      {!showOpening && !isMobileViewport && (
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
    </div>
  )
}

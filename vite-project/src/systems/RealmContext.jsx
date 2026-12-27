import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { clearSessionJourney, loadSessionJourney, saveSessionJourney } from './sessionJourney'
import { loadGameAchievements, loadGameScores, loadSoundPrefs, markGameCompleted, saveGameAchievement, saveGameScore } from './gameStorage'
import { getAchievementById } from './achievements'
import { getRankInfo } from './progression'
import { soundEngine } from './sound'
import { soundMixer } from './soundMixer'
import { getRouteMeta, getRouteWeather } from './weather'
import { getHouseById } from '../data/houses'

const RealmContext = createContext(null)

const KONAMI_SEQ = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const FIVE_DAY_PHASES = ['dawn', 'day', 'sunset', 'dusk', 'night']

const SCORE_KEY_TO_SLUG = {
  dragonRiderBest: 'dragon-rider',
  holdTheWallBest: 'hold-the-wall',
  blackwaterBest: 'blackwater',
  duelWins: 'sword-duel',
  claimThroneWins: 'throne',
  throneSurvivalBest: 'throne-survival',
  dragonEggBest: 'dragon-egg',
  joustWins: 'joust',
  masterCoinBest: 'master-coin',
  battleWins: 'battle',
  sigilMatchBest: 'sigil-match',
  whoSaidItBest: 'who-said-it',
  nameHouseBest: 'name-house',
  triviaBest: 'battle-trivia',
}

// Expanded 15+ Canonical Easter Egg Definitions
const WHISPER_EFFECTS = [
  { match: 'valar morghulis', key: 'valar-morghulis', ach: 'valar-morghulis', archive: 4, type: 'valar', title: 'VALAR DOHAERIS', sub: 'All men must serve. The House of Black and White opens Archive IV.', sound: 'sword' },
  { match: 'valar dohaeris', key: 'valar-dohaeris', archive: 4, type: 'valar', title: 'A GIRL HAS NO NAME', sub: 'You know the Braavosi answer. The Many-Faced God watches silently.', sound: 'sword' },
  { match: 'dracarys', key: 'dracarys', ach: 'dracarys-secret', archive: 5, type: 'dragon', mode: 'dragon', weather: 'embers', title: 'DRACARYS', sub: 'Dragon Mode Awakened — Fire and Blood sweep across the Seven Kingdoms.', sound: 'fire' },
  { match: 'fire and blood', key: 'fire-and-blood', archive: 5, type: 'dragon', mode: 'dragon', weather: 'embers', title: 'FIRE AND BLOOD', sub: 'The words of Old Valyria ignite the skies above Dragonstone.', sound: 'fire' },
  { match: 'winter is coming', key: 'winter-coming', archive: 2, type: 'walker', weather: 'snow', title: 'WINTER IS COMING', sub: 'White ravens leave the Citadel. Northern snow sweeps the realm.', sound: 'transition' },
  { match: 'winter', key: 'winter-snow', archive: 2, type: 'toast', weather: 'snow', title: 'WINTER HAS COME', sub: 'Cold northern winds sweep across the archives as snow begins to fall.', sound: 'transition' },
  { match: 'white walker', key: 'white-walker-mode', archive: 6, type: 'walker', mode: 'white-walker', weather: 'snow', title: 'THE NIGHT KING HAS ARRIVED', sub: 'Bitter frost grips the Seven Kingdoms. The dead march south.', sound: 'bell' },
  { match: 'night king', key: 'white-walker-mode', archive: 6, type: 'walker', mode: 'white-walker', weather: 'snow', title: 'THE NIGHT KING HAS ARRIVED', sub: 'Bitter frost grips the Seven Kingdoms. The dead march south.', sound: 'bell' },
  { match: 'hodor', key: 'hodor', archive: 3, type: 'hodor', title: 'HOLD THE DOOR', sub: 'Hodor... Hold the door... Honor to the gentlest giant of Winterfell.', sound: 'transition' },
  { match: 'hold the door', key: 'hodor', archive: 3, type: 'hodor', title: 'HOLD THE DOOR', sub: 'Hodor... Hold the door... Honor to the gentlest giant of Winterfell.', sound: 'transition' },
  { match: 'chaos', key: 'chaos-ladder', archive: 4, type: 'chaos', title: 'CHAOS IS A LADDER', sub: 'Many who try to climb it fail and never get to try again. The climb is all there is.', sound: 'sword' },
  { match: 'rains of castamere', key: 'red-wedding', ach: 'red-wedding-echo', archive: 2, type: 'red-wedding', title: 'THE NORTH REMEMBERS', sub: 'The doors bar shut. A lone bell tolls across the Twins.', sound: 'bell' },
  { match: 'red wedding', key: 'red-wedding', ach: 'red-wedding-echo', archive: 2, type: 'red-wedding', title: 'THE NORTH REMEMBERS', sub: 'The doors bar shut. A lone bell tolls across the Twins.', sound: 'bell' },
  { match: 'the north remembers', key: 'north-remembers-whisper', archive: 3, type: 'valar', weather: 'snow', title: 'THE NORTH REMEMBERS', sub: 'Lord Wyman Manderly’s oath echoes from White Harbor to Winterfell.', sound: 'sword' },
  { match: 'what is dead may never die', key: 'drowned-god', archive: 5, type: 'valar', weather: 'storm', title: 'BUT RISES AGAIN, HARDER AND STRONGER', sub: 'Salt spray from the Iron Islands answers the Drowned God’s litany.', sound: 'bell' },
  { match: 'a lannister always pays his debts', key: 'lannister-gold', archive: 4, type: 'valar', title: 'HEAR ME ROAR', sub: 'Gold gleams in the vaults of Casterly Rock. Every ledger is balanced.', sound: 'achievement' },
  { match: 'you know nothing', key: 'ygritte', archive: 3, type: 'toast', weather: 'snow', title: 'YOU KNOW NOTHING, JON SNOW', sub: 'Ygritte’s voice drifts on the frozen wind beyond the Wall.', sound: 'transition' },
  { match: 'shame', key: 'shame-bell', archive: 2, type: 'red-wedding', title: 'SHAME · SHAME · SHAME', sub: 'The brass bell of the Great Sept tolls through the streets of King’s Landing.', sound: 'bell' },
  { match: 'not today', key: 'syrio-forel', archive: 6, type: 'valar', title: 'NOT TODAY', sub: 'First Sword of Braavos Syrio Forel’s lesson echoes in steel.', sound: 'sword' },
  { match: 'king in the north', key: 'king-north', archive: 7, type: 'valar', weather: 'snow', title: 'THE KING IN THE NORTH!', sub: 'Swords rise across Winterfell! Archive VII — The Forbidden Vault — unseals.', sound: 'achievement' },
]

export function RealmProvider({ children }) {
  const [chronicle, setChronicle] = useState(() => {
    const base = loadSessionJourney()
    const savedScores = loadGameScores()
    const savedAch = loadGameAchievements()
    const savedSound = loadSoundPrefs()
    return {
      ...base,
      gameScores: { ...base.gameScores, ...savedScores },
      achievements: Array.from(new Set([...base.achievements, ...savedAch])),
      settings: {
        ...base.settings,
        sound: savedSound.sound ?? base.settings.sound,
        music: savedSound.music ?? true,
        ambience: savedSound.ambience ?? base.settings.ambience,
        vo: savedSound.vo ?? true,
        captions: savedSound.captions ?? true,
        volume: typeof savedSound.volume === 'number' ? savedSound.volume : 0.75,
        busVolumes: savedSound.busVolumes || { music: 0.72, ambience: 0.55, sfx: 0.78, vo: 0.95 },
      },
    }
  })
  const [toasts, setToasts] = useState([])
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [oathReveal, setOathReveal] = useState(null)
  const [easterOverlay, setEasterOverlay] = useState(null)
  const [globalMode, setGlobalMode] = useState(null)
  const [weatherOverride, setWeatherOverride] = useState(null)
  const [transitionState, setTransitionState] = useState({ active: false, title: '', sub: '', sigil: 'crown', style: 'sigil' })
  const [autoDayIndex, setAutoDayIndex] = useState(2)

  const location = useLocation()
  const navigate = useNavigate()
  const konamiRef = useRef([])
  const toastIdRef = useRef(0)

  const pushToast = useCallback((toast) => {
    const id = ++toastIdRef.current
    setToasts((prev) => [...prev.slice(-3), { id, ...toast }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, toast.duration || 4200)
  }, [])

  // Persist ephemeral session journey to sessionStorage only (NO localStorage account storage)
  useEffect(() => {
    saveSessionJourney(chronicle)
  }, [chronicle])

  // Dynamic SEO page title per route
  useEffect(() => {
    const meta = getRouteMeta(location.pathname)
    document.title = `${meta.title} — The Realm of Westeros`
  }, [location.pathname])

  const activeDayPhase =
    chronicle.settings.dayPhase === 'auto'
      ? FIVE_DAY_PHASES[autoDayIndex % FIVE_DAY_PHASES.length]
      : chronicle.settings.dayPhase

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-house', chronicle.house || 'stark')
    root.setAttribute('data-time', activeDayPhase)
    root.setAttribute('data-continuity', chronicle.continuityMode || 'both')
    root.setAttribute(
      'data-motion',
      chronicle.settings.reducedMotion || chronicle.settings.animations === 'low' ? 'low' : 'high'
    )
    if (globalMode) root.setAttribute('data-mode', globalMode)
    else root.removeAttribute('data-mode')
  }, [chronicle.house, chronicle.continuityMode, chronicle.settings.reducedMotion, chronicle.settings.animations, activeDayPhase, globalMode])

  useEffect(() => {
    soundEngine.configure(chronicle.settings)
    soundMixer.configure(chronicle.settings)
    const onGesture = () => soundMixer.markUserGesture()
    const onVis = () => {
      if (document.hidden) {
        soundEngine.stopAmbience()
        soundMixer.stopAmbience(0.25)
      } else if (chronicle.settings.sound && chronicle.settings.ambience) {
        soundEngine.startAmbience()
      }
    }
    window.addEventListener('pointerdown', onGesture, { once: true, passive: true })
    window.addEventListener('keydown', onGesture, { once: true, passive: true })
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [chronicle.settings])

  const unlockArchiveTier = useCallback((tier) => {
    setChronicle((prev) => {
      if (prev.unlockedArchives?.includes(tier)) return prev
      return {
        ...prev,
        unlockedArchives: [...(prev.unlockedArchives || [1]), tier].sort((a, b) => a - b),
      }
    })
  }, [])

  const addXp = useCallback(
    (amount, reason) => {
      if (!amount) return
      setChronicle((prev) => {
        const nextXp = (prev.xp || 0) + amount
        return { ...prev, xp: nextXp, knowledgePoints: nextXp }
      })
      if (reason) {
        pushToast({ kind: 'xp', title: `+${amount} KNOWLEDGE`, body: reason, duration: 2800 })
      }
    },
    [pushToast]
  )

  const unlockAchievement = useCallback(
    (achievementId) => {
      const ach = getAchievementById(achievementId)
      if (!ach) return
      setChronicle((prev) => {
        if (prev.achievements.includes(achievementId)) return prev
        saveGameAchievement(achievementId)
        soundEngine.playAchievement()
        setTimeout(() => {
          pushToast({
            kind: 'achievement',
            title: `DISCOVERY: ${ach.title}`,
            body: `${ach.description} (+${ach.xp} Knowledge)`,
            duration: 5000,
          })
        }, 100)
        const nextXp = prev.xp + ach.xp
        const nextCount = prev.achievements.length + 1
        const autoTiers = [...(prev.unlockedArchives || [1])]
        if (nextCount >= 2 && !autoTiers.includes(2)) autoTiers.push(2)
        if (nextCount >= 4 && !autoTiers.includes(3)) autoTiers.push(3)
        if (nextCount >= 7 && !autoTiers.includes(7)) autoTiers.push(7)
        return {
          ...prev,
          xp: nextXp,
          knowledgePoints: nextXp,
          achievements: [...prev.achievements, achievementId],
          unlockedArchives: autoTiers.sort((a, b) => a - b),
        }
      })
    },
    [pushToast]
  )

  const recordSecret = useCallback((secretKey) => {
    setChronicle((prev) => {
      if (prev.secretsFound.includes(secretKey)) return prev
      const nextSecrets = [...prev.secretsFound, secretKey]
      const nextXp = prev.xp + 75
      const tiers = new Set(prev.unlockedArchives || [1])
      if (nextSecrets.length >= 1) tiers.add(2)
      if (nextSecrets.length >= 3) tiers.add(5)
      if (nextSecrets.length >= 5) tiers.add(7)
      return {
        ...prev,
        xp: nextXp,
        knowledgePoints: nextXp,
        secretsFound: nextSecrets,
        unlockedArchives: Array.from(tiers).sort((a, b) => a - b),
      }
    })
  }, [])

  const triggerEasterEgg = useCallback(
    (rawCommand) => {
      const cmd = rawCommand.trim().toLowerCase()
      if (!cmd) return false

      if (cmd === 'konami') {
        soundEngine.playFire()
        recordSecret('konami-dragon')
        unlockAchievement('dracarys-secret')
        unlockArchiveTier(7)
        setGlobalMode('dragon')
        setWeatherOverride('embers')
        setEasterOverlay({
          type: 'dragon',
          title: 'DRACARYS · DRAGON MODE',
          subtitle: 'The Konami Seal shattered! Fire and Blood awaken Archive VII — The Forbidden Vault.',
        })
        setTimeout(() => setEasterOverlay(null), 4400)
        setTimeout(() => setGlobalMode(null), 9000)
        return true
      }

      const found = WHISPER_EFFECTS.find((w) => cmd.includes(w.match))
      if (!found) return false

      if (found.sound === 'fire') soundEngine.playFire()
      else if (found.sound === 'bell') soundEngine.playBell()
      else if (found.sound === 'achievement') soundEngine.playAchievement()
      else if (found.sound === 'transition') soundEngine.playTransition()
      else soundEngine.playSword()

      recordSecret(found.key)
      if (found.ach) unlockAchievement(found.ach)
      if (found.archive) unlockArchiveTier(found.archive)
      if (found.weather) setWeatherOverride(found.weather)
      if (found.mode) {
        setGlobalMode(found.mode)
        setTimeout(() => setGlobalMode(null), 9000)
      }

      if (found.type === 'toast') {
        pushToast({ kind: 'raven', title: found.title, body: found.sub, duration: 4800 })
      } else {
        setEasterOverlay({ type: found.type, title: found.title, subtitle: found.sub })
        setTimeout(() => setEasterOverlay(null), 4200)
      }
      return true
    },
    [pushToast, recordSecret, unlockAchievement, unlockArchiveTier]
  )

  const navigateRealm = useCallback(
    (to, customMeta = null) => {
      if (to === location.pathname) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      soundEngine.playTransition()
      setAutoDayIndex((i) => (i + 1) % FIVE_DAY_PHASES.length)
      setWeatherOverride(null)
      const meta = customMeta || getRouteMeta(to)
      const isLowMotion = chronicle.settings.reducedMotion || chronicle.settings.animations === 'low'

      if (isLowMotion) {
        navigate(to)
        window.scrollTo(0, 0)
        return
      }

      const style = to.startsWith('/the-wall')
        ? 'ice'
        : to.startsWith('/dragons') || to.startsWith('/iron-throne')
        ? 'fire'
        : to.startsWith('/citadel') || to.startsWith('/chronicles')
        ? 'parchment'
        : 'sigil'

      setTransitionState({ active: true, title: meta.title, sub: meta.sub, sigil: meta.sigil, style })
      setTimeout(() => {
        navigate(to)
        window.scrollTo(0, 0)
      }, 360)
      setTimeout(() => {
        setTransitionState((prev) => ({ ...prev, active: false }))
      }, 820)
    },
    [chronicle.settings.animations, chronicle.settings.reducedMotion, location.pathname, navigate]
  )

  // Global Keyboard Shortcuts (Ctrl+K Command Palette, /, M, H, C, D, G, T, R + Konami)
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((o) => !o)
        return
      }
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return

      if (e.key === '/') {
        e.preventDefault()
        setCommandOpen(true)
        return
      }

      // Single-key Maester navigation shortcuts — disabled inside /games/:gameId arenas and /known-world so 3D camera & narration keys (WASD, H, T, N) work freely!
      const inInteractiveArena =
        /^\/games\/[^/]+/.test(location.pathname) || location.pathname.startsWith('/known-world')
      if (!inInteractiveArena && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const k = e.key.toLowerCase()
        if (k === 'm') navigateRealm('/map')
        else if (k === 'h') navigateRealm('/houses')
        else if (k === 'c') navigateRealm('/characters')
        else if (k === 'd') navigateRealm('/dragons')
        else if (k === 'g') navigateRealm('/games')
        else if (k === 't') navigateRealm('/chronicles')
      }

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      konamiRef.current = [...konamiRef.current.slice(-(KONAMI_SEQ.length - 1)), key]
      if (KONAMI_SEQ.every((k, i) => konamiRef.current[i] === k)) {
        konamiRef.current = []
        triggerEasterEgg('konami')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [location.pathname, navigateRealm, triggerEasterEgg])

  const swearHouseOath = useCallback(
    (houseId) => {
      const house = getHouseById(houseId)
      if (!house) return
      soundEngine.playSword()
      setChronicle((prev) => ({
        ...prev,
        house: houseId,
        houseSworn: true,
        visitedHouses: prev.visitedHouses.includes(houseId) ? prev.visitedHouses : [...prev.visitedHouses, houseId],
      }))
      setOathReveal({ house })
      unlockAchievement('sworn-bannerman')
    },
    [unlockAchievement]
  )

  const visitLocation = useCallback(
    (locationId) => {
      setChronicle((prev) => {
        if (prev.visitedLocations.includes(locationId)) return prev
        const updated = [...prev.visitedLocations, locationId]
        if (updated.length >= 5) {
          setTimeout(() => unlockAchievement('cartographer'), 200)
        }
        const nextXp = prev.xp + 30
        return { ...prev, xp: nextXp, knowledgePoints: nextXp, visitedLocations: updated }
      })
    },
    [unlockAchievement]
  )

  const visitHouse = useCallback(
    (houseId) => {
      setChronicle((prev) => {
        const already = prev.visitedHouses.includes(houseId)
        const nextVisited = already ? prev.visitedHouses : [...prev.visitedHouses, houseId]
        const nextXp = already ? prev.xp : prev.xp + 25
        return { ...prev, xp: nextXp, knowledgePoints: nextXp, visitedHouses: nextVisited }
      })
      if (houseId === 'stark') unlockAchievement('north-remembers')
      if (houseId === 'targaryen') unlockAchievement('fire-and-blood')
      if (houseId === 'lannister') unlockAchievement('hear-me-roar')
    },
    [unlockAchievement]
  )

  const recordGameResult = useCallback(
    (gameKey, score, won = false, xpReward = 60, completedSlug = null) => {
      saveGameScore(gameKey, score)
      const slug = completedSlug || SCORE_KEY_TO_SLUG[gameKey]
      if (won && slug) markGameCompleted(slug)
      setChronicle((prev) => {
        const prevBest = prev.gameScores[gameKey] || 0
        const nextXp = prev.xp + xpReward
        return {
          ...prev,
          xp: nextXp,
          knowledgePoints: nextXp,
          gamesPlayed: (prev.gamesPlayed || 0) + 1,
          gamesWon: (prev.gamesWon || 0) + (won ? 1 : 0),
          gameScores: { ...prev.gameScores, [gameKey]: Math.max(prevBest, score) },
        }
      })
      pushToast({ kind: 'xp', title: `+${xpReward} KNOWLEDGE`, body: won ? 'Trial victory sealed in the Royal Arcade.' : 'Trial score recorded.', duration: 2600 })
    },
    [pushToast]
  )

  const recordQuizResult = useCallback((quizKey, value, xpReward = 80) => {
    setChronicle((prev) => {
      const nextXp = prev.xp + xpReward
      return {
        ...prev,
        xp: nextXp,
        knowledgePoints: nextXp,
        quizScores: {
          ...prev.quizScores,
          [quizKey]: typeof value === 'number' ? Math.max(prev.quizScores[quizKey] || 0, value) : value,
          personalityCompleted:
            quizKey === 'personalityResult'
              ? (prev.quizScores.personalityCompleted || 0) + 1
              : prev.quizScores.personalityCompleted,
        },
      }
    })
  }, [])

  const setContinuityMode = useCallback(
    (mode) => {
      soundEngine.playClick()
      setChronicle((prev) => ({ ...prev, continuityMode: mode }))
      pushToast({
        kind: 'raven',
        title: `CONTINUITY: ${mode === 'both' ? 'BOOKS & TV' : mode === 'book' ? 'BOOK CANON (ASOIAF)' : 'HBO TV CANON'}`,
        body: 'Lore annotations now highlight your chosen continuity.',
        duration: 2800,
      })
    },
    [pushToast]
  )

  const updateSettings = useCallback((patch) => {
    setChronicle((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const recordNightWatchOath = useCallback(
    (oathData) => {
      soundEngine.playSword()
      setChronicle((prev) => ({ ...prev, nightWatchOath: oathData }))
      unlockAchievement('oathkeeper')
      unlockArchiveTier(3)
    },
    [unlockAchievement, unlockArchiveTier]
  )

  const recordThroneClaim = useCallback((claimData) => {
    setChronicle((prev) => ({ ...prev, throneClaim: claimData }))
  }, [])

  const resetChronicle = useCallback(() => {
    const fresh = clearSessionJourney()
    setChronicle(fresh)
    setGlobalMode(null)
    setWeatherOverride(null)
    pushToast({ kind: 'raven', title: 'NEW JOURNEY BEGUN', body: `You walk the Kingsroad anew as ${fresh.ephemeralTitle}.` })
  }, [pushToast])

  // Compatibility alias for any component calling updatePlayer or manualSave
  const updatePlayer = useCallback(() => {}, [])
  const manualSave = useCallback(() => {
    saveSessionJourney(chronicle)
    soundEngine.playClick()
    pushToast({ kind: 'raven', title: 'SESSION SEALED', body: 'Your current visit progress is active for this browser session.' })
  }, [chronicle, pushToast])

  const activeWeather = weatherOverride || getRouteWeather(location.pathname, chronicle.house)
  const rankInfo = getRankInfo(chronicle.xp)

  return (
    <RealmContext.Provider
      value={{
        chronicle,
        rankInfo,
        toasts,
        settingsOpen,
        setSettingsOpen,
        commandOpen,
        setCommandOpen,
        oathReveal,
        setOathReveal,
        easterOverlay,
        setEasterOverlay,
        globalMode,
        activeWeather,
        setWeatherOverride,
        activeDayPhase,
        transitionState,
        navigateRealm,
        pushToast,
        addXp,
        unlockAchievement,
        unlockArchiveTier,
        recordSecret,
        triggerEasterEgg,
        swearHouseOath,
        visitLocation,
        visitHouse,
        recordGameResult,
        recordQuizResult,
        setContinuityMode,
        updatePlayer,
        updateSettings,
        recordNightWatchOath,
        recordThroneClaim,
        manualSave,
        resetChronicle,
      }}
    >
      {children}
    </RealmContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRealm() {
  const ctx = useContext(RealmContext)
  if (!ctx) throw new Error('useRealm must be used within RealmProvider')
  return ctx
}

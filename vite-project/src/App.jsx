import { lazy, Suspense, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { RealmProvider } from './systems/RealmContext'
import Navigation from './components/Navigation/Navigation'
import LoadingScreen from './components/LoadingScreen/LoadingScreen'
import PageTransition from './components/PageTransition/PageTransition'
import WeatherCanvas from './components/WeatherCanvas/WeatherCanvas'
import ToastContainer from './components/Toast/ToastContainer'
import EasterEggOverlay from './components/EasterEggOverlay/EasterEggOverlay'
import RavenWidget from './components/RavenWidget/RavenWidget'
import SettingsModal from './components/SettingsModal/SettingsModal'
import CreatorNote from './components/CreatorNote/CreatorNote'
import Footer from './components/Footer/Footer'
import Home from './pages/Home'

const CommandPalette = lazy(() => import('./components/CommandPalette/CommandPalette'))

const RealmHub = lazy(() => import('./pages/RealmHub'))
const Rulers = lazy(() => import('./pages/Rulers'))
const RulerDetail = lazy(() => import('./pages/RulerDetail'))
const WarRoom = lazy(() => import('./pages/WarRoom'))
const Citadel = lazy(() => import('./pages/Citadel'))
const Journey = lazy(() => import('./pages/Journey'))
const Houses = lazy(() => import('./pages/Houses'))
const HouseDetail = lazy(() => import('./pages/HouseDetail'))
const Characters = lazy(() => import('./pages/Characters'))
const CharacterDetail = lazy(() => import('./pages/CharacterDetail'))
const MapPage = lazy(() => import('./pages/Map'))
const KnownWorld = lazy(() => import('./pages/KnownWorld'))
const Chronicles = lazy(() => import('./pages/Chronicles'))
const Battles = lazy(() => import('./pages/Battles'))
const Dragons = lazy(() => import('./pages/Dragons'))
const Weapons = lazy(() => import('./pages/Weapons'))
const Religions = lazy(() => import('./pages/Religions'))
const Organizations = lazy(() => import('./pages/Organizations'))
const KingsLanding = lazy(() => import('./pages/KingsLanding'))
const TheWall = lazy(() => import('./pages/TheWall'))
const IronThrone = lazy(() => import('./pages/IronThrone'))
const Games = lazy(() => import('./pages/Games'))
const GamePlay = lazy(() => import('./pages/GamePlay'))
const Quiz = lazy(() => import('./pages/Quiz'))
const SecretArchive = lazy(() => import('./pages/SecretArchive'))
const NotFound = lazy(() => import('./pages/NotFound'))

function PageFallback() {
  return (
    <div className="realm-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontFamily: 'var(--font-heading)', fontSize: 11, letterSpacing: '0.38em', color: 'var(--gold)' }}>
        UNSEALING ARCHIVE...
      </p>
    </div>
  )
}

function RealmShell() {
  const location = useLocation()
  const isGameArena =
    /^\/games\/[^/]+/.test(location.pathname) || location.pathname === '/known-world'
  const [introDone, setIntroDone] = useState(() => {
    try {
      return window.sessionStorage.getItem('westeros_intro_seen') === '1'
    } catch {
      return false
    }
  })

  const finishIntro = () => {
    try {
      window.sessionStorage.setItem('westeros_intro_seen', '1')
    } catch {
      // ignore storage errors
    }
    setIntroDone(true)
  }

  return (
    <>
      {!introDone && !isGameArena && <LoadingScreen onDone={finishIntro} />}
      <WeatherCanvas />
      {!isGameArena && <Navigation />}
      <PageTransition />
      <main className={isGameArena ? 'realm-main realm-main--arena' : 'realm-main'}>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/realm" element={<RealmHub />} />
            <Route path="/rulers" element={<Rulers />} />
            <Route path="/rulers/:id" element={<RulerDetail />} />
            <Route path="/war-room" element={<WarRoom />} />
            <Route path="/citadel" element={<Citadel />} />
            <Route path="/houses" element={<Houses />} />
            <Route path="/houses/:id" element={<HouseDetail />} />
            <Route path="/characters" element={<Characters />} />
            <Route path="/characters/:id" element={<CharacterDetail />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/known-world" element={<KnownWorld />} />
            <Route path="/chronicles" element={<Chronicles />} />
            <Route path="/history" element={<Chronicles />} />
            <Route path="/battles" element={<Battles />} />
            <Route path="/dragons" element={<Dragons />} />
            <Route path="/weapons" element={<Weapons />} />
            <Route path="/religions" element={<Religions />} />
            <Route path="/organizations" element={<Organizations />} />
            <Route path="/kings-landing" element={<KingsLanding />} />
            <Route path="/the-wall" element={<TheWall />} />
            <Route path="/iron-throne" element={<IronThrone />} />
            <Route path="/games" element={<Games />} />
            <Route path="/games/:gameId" element={<GamePlay />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/journey" element={<Journey />} />
            <Route path="/profile" element={<Journey />} />
            <Route path="/secret" element={<SecretArchive />} />
            <Route path="/archives" element={<SecretArchive />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!isGameArena && <CreatorNote />}
      {!isGameArena && <Footer />}
      {!isGameArena && <RavenWidget />}
      <ToastContainer />
      <EasterEggOverlay />
      <Suspense fallback={null}>
        <CommandPalette />
      </Suspense>
      <SettingsModal />
    </>
  )
}

const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'

export default function App() {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <RealmProvider>
        <RealmShell />
      </RealmProvider>
    </BrowserRouter>
  )
}

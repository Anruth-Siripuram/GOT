import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getGameBySlug } from '../data/gamesRegistry'
import { useRealm } from '../systems/RealmContext'
import GameArena from '../components/Game/GameArena'
import DragonRiderGame from '../components/Game/DragonRiderGame'
import HoldTheWallGame from '../components/Game/HoldTheWallGame'
import BlackwaterGame from '../components/Game/BlackwaterGame'
import SwordDuelGame from '../components/Game/SwordDuelGame'
import ThroneGame from '../components/Game/ThroneGame'
import DragonEggGame from '../components/Game/DragonEggGame'
import TournamentJoustGame from '../components/Game/TournamentJoustGame'
import MasterOfCoinGame from '../components/Game/MasterOfCoinGame'
import BattleSimulator from '../components/Game/BattleSimulator'
import SigilMatchGame from '../components/Game/SigilMatchGame'
import { BattleTriviaGame, NameThatHouseGame, WhoSaidItGame } from '../components/Game/LoreGames'
import NotFound from './NotFound'

export default function GamePlay() {
  const { gameId } = useParams()
  const game = getGameBySlug(gameId)
  const { chronicle } = useRealm()

  const [paused, setPaused] = useState(false)
  const [restartToken, setRestartToken] = useState(0)
  const [liveHud, setLiveHud] = useState({ score: null, statusBadge: null, canPause: false })

  const handleTogglePause = useCallback(() => {
    setPaused((p) => !p)
  }, [])

  const handleRestart = useCallback(() => {
    setPaused(false)
    setRestartToken((t) => t + 1)
  }, [])

  if (!game) {
    return <NotFound />
  }

  const bestScore = chronicle.gameScores?.[game.scoreKey] || 0
  const arenaProps = {
    paused,
    restartToken,
    onHudChange: setLiveHud,
    onRequestPause: () => setPaused(true),
    onRequestResume: () => setPaused(false),
  }

  const renderGame = () => {
    switch (game.slug) {
      case 'dragon-rider':
        return <DragonRiderGame key={`dr-${restartToken}`} {...arenaProps} />
      case 'hold-the-wall':
        return <HoldTheWallGame key={`hw-${restartToken}`} {...arenaProps} />
      case 'blackwater':
        return <BlackwaterGame key={`bw-${restartToken}`} {...arenaProps} />
      case 'sword-duel':
        return <SwordDuelGame key={`sd-${restartToken}`} {...arenaProps} />
      case 'throne':
        return <ThroneGame key={`th-claim-${restartToken}`} mode="claim" {...arenaProps} />
      case 'throne-survival':
        return <ThroneGame key={`th-surv-${restartToken}`} mode="survival" {...arenaProps} />
      case 'dragon-egg':
        return <DragonEggGame key={`de-${restartToken}`} />
      case 'joust':
        return <TournamentJoustGame key={`jt-${restartToken}`} />
      case 'master-coin':
        return <MasterOfCoinGame key={`mc-${restartToken}`} />
      case 'battle':
        return <BattleSimulator key={`bt-${restartToken}`} />
      case 'sigil-match':
        return <SigilMatchGame key={`sm-${restartToken}`} />
      case 'who-said-it':
        return <WhoSaidItGame key={`ws-${restartToken}`} />
      case 'name-house':
        return <NameThatHouseGame key={`nh-${restartToken}`} />
      case 'battle-trivia':
        return <BattleTriviaGame key={`tr-${restartToken}`} />
      default:
        return <NotFound />
    }
  }

  return (
    <GameArena
      game={game}
      score={liveHud.score}
      bestScore={bestScore}
      statusBadge={liveHud.statusBadge}
      paused={paused}
      canPause={liveHud.canPause}
      onTogglePause={handleTogglePause}
      onRestart={handleRestart}
    >
      {renderGame()}
    </GameArena>
  )
}

import { useRealm } from '../../systems/RealmContext'
import Sigil from '../Sigil/Sigil'
import './PageTransition.css'

export default function PageTransition() {
  const { transitionState } = useRealm()
  const style = transitionState.style || 'sigil'

  return (
    <div
      className={`realm-transition realm-transition--${style} ${transitionState.active ? 'is-active' : ''}`}
      aria-hidden={!transitionState.active}
    >
      <div className="realm-transition-inner">
        <div className="realm-transition-sigil">
          <Sigil
            type={transitionState.sigil || 'crown'}
            size={58}
            color={style === 'ice' ? '#9fd8ff' : style === 'fire' ? '#f0823a' : 'var(--gold)'}
          />
        </div>
        <h2 className="realm-transition-title">{transitionState.title}</h2>
        <p className="realm-transition-sub">{transitionState.sub}</p>
      </div>
    </div>
  )
}

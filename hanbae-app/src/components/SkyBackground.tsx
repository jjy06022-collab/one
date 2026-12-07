import type { SkyPhase } from '../app/sky'

const PHASES: SkyPhase[] = ['dawn', 'day', 'sunset', 'night']

/**
 * 홈 상단 하늘 — 단계별 그라데이션을 겹쳐 두고 현재 단계만 보이게 해서 부드럽게 전환.
 * 아래쪽은 마스크로 흰 배경에 자연스럽게 녹아듦. 순수 장식이라 스크린리더에서 숨김.
 */
export default function SkyBackground({ phase }: { phase: SkyPhase }) {
  return (
    <div className={`sky sky-${phase}`} aria-hidden="true">
      {PHASES.map((p) => (
        <div key={p} className={`sky-layer sky-layer-${p}${p === phase ? ' is-on' : ''}`} />
      ))}
      <div className="sky-stars" />
      <div className="sky-glow" />
      <div className="sky-clouds">
        <span className="cloud c1" />
        <span className="cloud c2" />
        <span className="cloud c3" />
      </div>
    </div>
  )
}

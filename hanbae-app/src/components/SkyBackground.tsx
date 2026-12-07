import type { SkyPhase } from '../app/sky'

const PHASES: SkyPhase[] = ['dawn', 'day', 'sunset', 'night']

/**
 * 홈 상단 하늘 — 사진처럼 부드러운 하늘.
 * 그라데이션 + 흐릿한 햇무리(또는 달빛) + 크게 번진 구름 덩어리만 사용하고 윤곽선은 두지 않음.
 * 단계별 요소를 겹쳐 두고 현재 단계만 보이게 해서 부드럽게 전환. 순수 장식이라 스크린리더에서 숨김.
 */
export default function SkyBackground({ phase }: { phase: SkyPhase }) {
  return (
    <div className={`sky sky-${phase}`} aria-hidden="true">
      {PHASES.map((p) => (
        <div key={p} className={`sky-layer sky-layer-${p}${p === phase ? ' is-on' : ''}`} />
      ))}

      <svg className="sky-scene" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="glow-sun">
            <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="0.16" stopColor="#fffdf2" stopOpacity="0.85" />
            <stop offset="0.45" stopColor="#fff8e4" stopOpacity="0.28" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glow-warm">
            <stop offset="0" stopColor="#fff3dc" stopOpacity="1" />
            <stop offset="0.2" stopColor="#ffd2a6" stopOpacity="0.7" />
            <stop offset="0.55" stopColor="#ff9f8a" stopOpacity="0.22" />
            <stop offset="1" stopColor="#ff9f8a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glow-moon">
            <stop offset="0" stopColor="#eef1ff" stopOpacity="0.9" />
            <stop offset="0.12" stopColor="#dfe5fb" stopOpacity="0.45" />
            <stop offset="0.5" stopColor="#b9c3e6" stopOpacity="0.1" />
            <stop offset="1" stopColor="#b9c3e6" stopOpacity="0" />
          </radialGradient>

          {/* 구름 — 타원 뭉치를 난류로 흐트러뜨리고 크게 번지게 */}
          <filter id="cloud-soft" x="-40%" y="-80%" width="180%" height="260%">
            <feTurbulence type="fractalNoise" baseFrequency="0.011 0.022" numOctaves="3" seed="8" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="48" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation="11" />
          </filter>
          <filter id="blur-sm" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* 해 — 윤곽 없는 빛 덩어리, 단계마다 높이가 바뀌며 이동 */}
        <g className="scene-sun">
          <circle className="sun-glow" r="130" fill="url(#glow-sun)" />
          <circle className="sun-glow-warm" r="160" fill="url(#glow-warm)" />
          <circle className="sun-core" r="18" filter="url(#blur-sm)" />
        </g>

        {/* 달 — 흐린 하늘 너머로 번진 달빛 */}
        <g className="scene-moon">
          <circle r="90" fill="url(#glow-moon)" />
          <circle r="11" fill="#f3f1e8" filter="url(#blur-sm)" opacity="0.85" />
        </g>

        {/* 구름 덩어리 — 위는 빛 받는 면, 아래는 그늘 */}
        <g className="scene-clouds">
          <g className="cloud-drift d1">
            <g filter="url(#cloud-soft)">
              <ellipse className="cloud-shade" cx="40" cy="196" rx="110" ry="26" />
              <ellipse className="cloud-body" cx="30" cy="182" rx="104" ry="28" />
              <ellipse className="cloud-body" cx="120" cy="174" rx="60" ry="20" />
            </g>
          </g>
          <g className="cloud-drift d2">
            <g filter="url(#cloud-soft)">
              <ellipse className="cloud-shade" cx="300" cy="120" rx="100" ry="22" />
              <ellipse className="cloud-body" cx="292" cy="108" rx="96" ry="24" />
              <ellipse className="cloud-body" cx="214" cy="118" rx="50" ry="16" />
            </g>
          </g>
          <g className="cloud-drift d3">
            <g filter="url(#cloud-soft)">
              <ellipse className="cloud-body cloud-thin" cx="250" cy="20" rx="100" ry="16" />
              <ellipse className="cloud-body cloud-thin" cx="330" cy="236" rx="90" ry="18" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  )
}

import { useId } from 'react'

/**
 * 한배 로고 — 파란 유리 질감 사각형 + 흰 원 + 흰 물결(위 하늘, 아래 바다)
 * 스플래시·로그인 등 앱 안 모든 화면에서 이 모양 하나만 씀.
 * 선 그리기 모션은 스플래시 CSS가 .logo-ring / .logo-wave / .logo-fill에 걸어 줌.
 */
export default function LogoMark({ size = 120, className = '' }: { size?: number; className?: string }) {
  const clipId = useId()
  return (
    <div
      className={`logo-mark ${className}`.trim()}
      style={{ width: size, height: size, borderRadius: size * 0.27 }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" width={size * 0.93} height={size * 0.93}>
        <defs>
          <clipPath id={clipId}>
            <circle cx="50" cy="50" r="28" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <g className="logo-fill">
            <rect width="100" height="100" fill="#6cbbee" />
            <path d="M10 55 C26 46 42 45 56 51 S78 58 92 49 V100 H10 Z" fill="#1c6cc2" />
          </g>
          <path
            className="logo-wave"
            d="M12 52 C27 44 42 43 56 48.5 S78 55 90 47"
            pathLength={1}
            fill="none"
            stroke="#fff"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        </g>
        <circle
          className="logo-ring"
          cx="50"
          cy="50"
          r="28"
          pathLength={1}
          fill="none"
          stroke="#fff"
          strokeWidth="4"
          transform="rotate(-90 50 50)"
        />
      </svg>
    </div>
  )
}

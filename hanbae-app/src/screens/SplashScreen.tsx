import Button from '../components/Button'
import { SERVICE_NAME, SLOGAN } from '../app/constants'

/** 스플래시 모션은 앱을 처음 열었을 때 한 번만 재생 */
let hasPlayed = false

export default function SplashScreen({ onStart }: { onStart: () => void }) {
  const animate = !hasPlayed
  hasPlayed = true

  return (
    <main className={`screen splash${animate ? '' : ' no-anim'}`}>
      <div className="splash-shape s1" aria-hidden="true" />
      <div className="splash-shape s2" aria-hidden="true" />
      <div className="splash-brand">
        <img className="splash-logo" src="/hanbae_app_icon.svg" alt="" width={88} height={88} />
        <h1 className="splash-title">{SERVICE_NAME}</h1>
        <p className="splash-slogan">{SLOGAN}</p>
      </div>
      <div className="screen-footer">
        <Button onClick={onStart}>시작하기</Button>
        <p className="hint">최초 등록부터 변동 신고까지 한 번에 관리하세요.</p>
      </div>
    </main>
  )
}

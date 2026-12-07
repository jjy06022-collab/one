import Button from '../components/Button'
import { SERVICE_NAME, SLOGAN } from '../app/constants'

export default function SplashScreen({ onStart }: { onStart: () => void }) {
  return (
    <main className="screen splash">
      <div className="splash-brand">
        <img src="/hanbae_app_icon.svg" alt="" width={96} height={96} />
        <h1>{SERVICE_NAME}</h1>
        <p>{SLOGAN}</p>
      </div>
      <div className="screen-footer">
        <Button onClick={onStart}>시작하기</Button>
        <p className="hint">최초 등록부터 변동 신고까지 한 번에 관리하세요.</p>
      </div>
    </main>
  )
}

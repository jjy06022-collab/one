import { useEffect, useState } from 'react'
import Button from '../components/Button'
import { SERVICE_NAME, SLOGAN } from '../app/constants'

/** 스플래시 모션은 앱을 처음 열었을 때 한 번만 재생 */
let hasPlayed = false

/**
 * 온보딩(스플래시) — 블루 그라데이션 + 반투명 아치 도형 + 흰색 굵은 문구 + 흰 알약 버튼
 * 기기 배경 그라데이션은 App에서 .device-onboarding으로 적용 (상태바·홈 바 영역까지 채움)
 */
export default function SplashScreen({ onStart }: { onStart: () => void }) {
  // 렌더 중이 아닌 effect에서 기록해야 StrictMode 이중 렌더에도 첫 재생이 유지됨
  const [animate] = useState(() => !hasPlayed)
  useEffect(() => {
    hasPlayed = true
  }, [])

  return (
    <main className={`screen splash${animate ? '' : ' no-anim'}`}>
      <div className="splash-arches" aria-hidden="true">
        <span className="arch a1" />
        <span className="arch a2" />
        <span className="arch a3" />
      </div>

      <div className="splash-top">
        <img className="splash-logo" src="/hanbae_app_icon.svg" alt="" width={60} height={60} />
        <h1 className="splash-title">{SERVICE_NAME}</h1>
        <p className="splash-slogan">{SLOGAN}</p>
      </div>

      <p className="splash-message">
        최초 등록부터 변동 신고까지
        <br />한 번에 관리하세요.
      </p>

      <div className="splash-footer">
        <Button variant="light" onClick={onStart}>
          시작하기
        </Button>
      </div>
    </main>
  )
}

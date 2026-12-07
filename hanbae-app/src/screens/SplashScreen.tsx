import { useEffect, useState } from 'react'
import Button from '../components/Button'
import LogoMark from '../components/LogoMark'
import { SERVICE_NAME, SLOGAN } from '../app/constants'

/** 등장 모션은 앱을 처음 열었을 때 한 번만 재생 (배경 흐름은 항상) */
let hasPlayed = false

/**
 * 온보딩(스플래시) — 레퍼런스: 유리 질감 사각형 안에서 로고가 그려지고, 로고가 위로 올라가며 문구·버튼이 올라옴
 * ① 배경의 흐릿한 하늘빛 덩어리가 천천히 흐름 → ② 가운데 앱 아이콘 사각형 등장 → ③ 흰 원·물결이 선으로 그려짐
 * → ④ 바다·하늘 색이 채워짐 → ⑤ 로고가 위로 살짝 올라가고 이름·문구·버튼이 아래에서 올라옴
 * 로고는 LogoMark(로그인 화면과 같은 모양) — 선 그리기 모션용 SVG
 */
export default function SplashScreen({ onStart }: { onStart: () => void }) {
  // 렌더 중이 아닌 effect에서 기록해야 StrictMode 이중 렌더에도 첫 재생이 유지됨
  const [animate] = useState(() => !hasPlayed)
  useEffect(() => {
    hasPlayed = true
  }, [])

  return (
    <main className={`screen splash${animate ? '' : ' no-anim'}`}>
      <div className="splash-flow" aria-hidden="true">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
      </div>

      <div className="splash-center">
        <LogoMark size={120} className="splash-mark" />
        <h1 className="splash-title">{SERVICE_NAME}</h1>
        <p className="splash-slogan">{SLOGAN}</p>
        <p className="splash-message">최초 등록부터 변동 신고까지 한 번에 관리하세요.</p>
      </div>

      <div className="splash-footer">
        <Button className="btn-pill" onClick={onStart}>
          시작하기
        </Button>
      </div>
    </main>
  )
}

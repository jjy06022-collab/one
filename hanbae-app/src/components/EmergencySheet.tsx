import { useEffect, useRef } from 'react'
import Button from './Button'
import Icon from './Icon'
import type { Voyage } from '../app/types'

/**
 * 해양사고 긴급신고 — 홈의 119 카드를 누르면 아래에서 올라오는 시트
 * 119 전화 버튼(해양 신고 122는 2016년 119로 통합) + 휴대폰 전파가 안 닿는 먼바다에서 쓸 선박 장비 안내
 * (VHF 16번은 국제 조난·안전 호출 채널, V-Pass는 어선위치발신장치의 구조 요청 버튼)
 */
export default function EmergencySheet({
  vesselName,
  crewCount,
  voyage,
  onClose,
}: {
  vesselName: string
  crewCount: number
  voyage: Voyage
  onClose: () => void
}) {
  const sheetRef = useRef<HTMLDivElement>(null)

  // 열릴 때 전화 버튼으로 초점, 닫힐 때 원래 카드로 복귀, Esc로 닫기
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    sheetRef.current?.querySelector<HTMLElement>('.btn-danger')?.focus()
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      const back = opener && opener !== document.body ? opener : document.querySelector<HTMLElement>('.emergency-call')
      back?.focus()
    }
  }, [onClose])

  return (
    <div className="sheet-layer">
      <button type="button" className="sheet-backdrop" aria-label="닫기" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="emergency-title" ref={sheetRef}>
        <span className="sheet-grip" aria-hidden="true" />
        <div>
          <h2 id="emergency-title">해양사고 긴급신고</h2>
          <p className="muted">바다에서 난 사고라고 말하고, 배 이름과 위치를 알려 주세요.</p>
        </div>

        <a className="btn btn-danger" href="tel:119">
          <Icon name="phone" size={22} />
          119에 전화하기
        </a>

        {/* 해경과 함께 쓰기 — 해경은 한배로 받은 명부를 이미 보고 있음 */}
        <section className="sheet-known" aria-labelledby="known-title">
          <h3 id="known-title">해경이 이미 아는 정보</h3>
          <p>
            <strong>
              {vesselName} · {voyage.status === 'sea' ? '승선' : '등록'} {crewCount}명 명부
            </strong>
            {voyage.status === 'sea'
              ? ` · ${voyage.since} 승선 체크 후 출항`
              : ' · 정박 중'}
          </p>
          <span>배 이름만 알면, 누가 탔는지는 해경이 한배 명부로 바로 확인해요.</span>
        </section>

        <section className="sheet-guide" aria-labelledby="no-signal-title">
          <h3 id="no-signal-title">휴대폰이 안 터질 때</h3>
          <ol>
            <li>
              <strong>VHF 무전기 16번 채널</strong>
              <span>조난 호출 채널이에요. 배 이름과 위치를 알리고 구조를 요청하세요.</span>
            </li>
            <li>
              <strong>V-Pass 구조 요청 버튼</strong>
              <span>어선위치발신장치의 구조 요청 버튼을 누르면 위치가 해경에 전달돼요.</span>
            </li>
          </ol>
        </section>

        <Button variant="secondary" onClick={onClose}>
          닫기
        </Button>
      </div>
    </div>
  )
}

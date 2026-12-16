import { useEffect, useRef } from 'react'
import Button from './Button'

/** 입항 확인 — 실수로 누르면 해경 화면에 정박 중으로 바뀌므로 한 번 더 물어봄 */
export default function ArriveSheet({
  crewCount,
  onConfirm,
  onClose,
}: {
  crewCount: number
  onConfirm: () => void
  onClose: () => void
}) {
  const sheetRef = useRef<HTMLDivElement>(null)

  // 열릴 때 '아직 바다예요'로 초점(실수 방지), Esc로 닫기
  useEffect(() => {
    sheetRef.current?.querySelector<HTMLElement>('.btn-secondary')?.focus()
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="sheet-layer">
      <button type="button" className="sheet-backdrop" aria-label="닫기" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="arrive-title" ref={sheetRef}>
        <span className="sheet-grip" aria-hidden="true" />
        <div>
          <h2 id="arrive-title">항구에 들어왔나요?</h2>
          <p className="muted">
            {crewCount}명이 모두 돌아온 뒤에 눌러 주세요.
          </p>
        </div>
        <Button onClick={onConfirm}>네, 입항했어요</Button>
        <Button variant="secondary" onClick={onClose}>
          아니요, 아직 바다예요
        </Button>
      </div>
    </div>
  )
}

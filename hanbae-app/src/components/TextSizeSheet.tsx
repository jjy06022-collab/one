import { useEffect, useRef, type KeyboardEvent } from 'react'
import Button from './Button'
import { TEXT_SCALES, type TextScaleId } from '../app/textScale'

interface Props {
  value: TextScaleId
  onChange: (id: TextScaleId) => void
  onClose: () => void
}

/** 글씨 크기 선택 — 아래에서 올라오는 시트. 고르는 즉시 화면 전체에 적용 */
export default function TextSizeSheet({ value, onChange, onClose }: Props) {
  const sheetRef = useRef<HTMLDivElement>(null)

  // 열릴 때 선택된 항목으로 초점, 닫힐 때 원래 버튼으로 복귀, Esc로 닫기
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    sheetRef.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      // 탭으로 연 경우 버튼에 초점이 없을 수 있어 글씨 크기 버튼으로 복귀
      const back = opener && opener !== document.body ? opener : document.querySelector<HTMLElement>('.text-size-btn')
      back?.focus()
    }
  }, [onClose])

  // 좌우 화살표로 단계 이동 (라디오 그룹 기본 동작)
  function onArrow(e: KeyboardEvent) {
    const i = TEXT_SCALES.findIndex((s) => s.id === value)
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = TEXT_SCALES[Math.min(TEXT_SCALES.length - 1, Math.max(0, i + step))]
    onChange(next.id)
    sheetRef.current?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.focus()
  }

  return (
    <div className="sheet-layer">
      <button type="button" className="sheet-backdrop" aria-label="닫기" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="text-size-title" ref={sheetRef}>
        <span className="sheet-grip" aria-hidden="true" />
        <h2 id="text-size-title">글씨 크기</h2>
        <p className="sheet-preview">
          제주 ○○호 승선원 3명
          <span>바다에서도 잘 보이는 크기로 골라 주세요.</span>
        </p>
        <div className="size-options" role="radiogroup" aria-labelledby="text-size-title" onKeyDown={onArrow}>
          {TEXT_SCALES.map((s) => (
            <button
              key={s.id}
              data-id={s.id}
              type="button"
              role="radio"
              aria-checked={s.id === value}
              tabIndex={s.id === value ? 0 : -1}
              className="size-option"
              onClick={() => onChange(s.id)}
            >
              <span className="size-glyph" style={{ fontSize: `${Math.round(18 * s.value)}px` }} aria-hidden="true">
                가
              </span>
              {s.label}
            </button>
          ))}
        </div>
        <Button onClick={onClose}>완료</Button>
      </div>
    </div>
  )
}

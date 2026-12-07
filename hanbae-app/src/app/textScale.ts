import { useCallback, useState } from 'react'

/** 글씨 크기 단계 — 본문·버튼 글씨에 곱하는 배율 (큰 제목 숫자는 그대로) */
export const TEXT_SCALES = [
  { id: 'sm', label: '작게', value: 0.9 },
  { id: 'md', label: '보통', value: 1 },
  { id: 'lg', label: '크게', value: 1.15 },
  { id: 'xl', label: '아주 크게', value: 1.3 },
] as const

export type TextScaleId = (typeof TEXT_SCALES)[number]['id']

const KEY = 'hanbae.textScale'

function load(): TextScaleId {
  try {
    const saved = localStorage.getItem(KEY)
    if (TEXT_SCALES.some((s) => s.id === saved)) return saved as TextScaleId
  } catch {
    // 저장소를 못 쓰는 환경이면 기본값
  }
  return 'md'
}

/** 선택한 글씨 크기 — 이 기기에만 저장 */
export function useTextScale() {
  const [id, setId] = useState<TextScaleId>(load)
  const change = useCallback((next: TextScaleId) => {
    setId(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // 저장 실패해도 이번 실행에는 적용
    }
  }, [])
  const value = TEXT_SCALES.find((s) => s.id === id)!.value
  return { id, value, change }
}

interface Props {
  steps: readonly string[]
  /** 0부터 시작 */
  current: number
}

/** 신고 단계 표시 — 색상 없이도 현재/완료 상태를 텍스트로 전달 */
export default function Stepper({ steps, current }: Props) {
  return (
    <ol className="stepper" aria-label={`전체 ${steps.length}단계 중 ${current + 1}단계`}>
      {steps.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo'
        return (
          <li key={label} className={`stepper-item is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="stepper-num" aria-hidden="true">
              {state === 'done' ? '✓' : i + 1}
            </span>
            <span>{label}</span>
            {state === 'done' && <span className="sr-only">(완료)</span>}
          </li>
        )
      })}
    </ol>
  )
}

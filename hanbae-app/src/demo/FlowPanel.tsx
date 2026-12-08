import { Fragment } from 'react'
import type { ScreenId, SignalPreview } from '../app/types'
import { SKY_PHASE_LABEL, type SkyPhase } from '../app/sky'

interface FlowNode {
  label: string
  screen: ScreenId
  /** 신고 단계 (최초 등록 0~3, 변동 신고 0~1) */
  step?: number
  /** 아직 구현 전인 화면 */
  pending?: boolean
}

interface FlowRow {
  title: string
  nodes: FlowNode[]
  /** 노드 사이를 화살표로 잇는지 (하단 메뉴처럼 병렬이면 false) */
  sequence?: boolean
}

const FLOWS: FlowRow[] = [
  {
    title: '시작 · 로그인',
    sequence: true,
    nodes: [
      { label: '스플래시', screen: 'splash' },
      { label: '로그인', screen: 'login' },
      { label: '홈', screen: 'home' },
    ],
  },
  {
    title: '선장 계정 만들기',
    sequence: true,
    nodes: [
      { label: '로그인', screen: 'login' },
      { label: '계정 만들기', screen: 'signup' },
      { label: '홈', screen: 'home' },
    ],
  },
  {
    title: '최초 승선원 등록',
    sequence: true,
    nodes: [
      { label: '홈', screen: 'home' },
      { label: '① 선장·소유자', screen: 'initialRegistration', step: 0 },
      { label: '② 어선 제원', screen: 'initialRegistration', step: 1 },
      { label: '③ 승선원 명부', screen: 'initialRegistration', step: 2 },
      { label: '④ 확인', screen: 'initialRegistration', step: 3 },
      { label: '신고 완료', screen: 'complete' },
    ],
  },
  {
    title: '승선원 변동 신고',
    sequence: true,
    nodes: [
      { label: '홈', screen: 'home' },
      { label: '① 변동 선택', screen: 'crewChange', step: 0 },
      { label: '② 확인', screen: 'crewChange', step: 1 },
      { label: '신고 완료', screen: 'complete' },
    ],
  },
  {
    title: '출항 전 승선 확인',
    sequence: true,
    nodes: [
      { label: '홈', screen: 'home' },
      { label: '명부·실제 인원 확인', screen: 'departureCheck' },
      { label: '출항 (홈)', screen: 'home' },
    ],
  },
  {
    title: '하단 메뉴',
    nodes: [
      { label: '홈', screen: 'home' },
      { label: '승선원', screen: 'crew' },
      { label: '신고 이력', screen: 'history' },
      { label: '알림', screen: 'notifications' },
    ],
  },
]

interface Props {
  screen: ScreenId
  regStep: number
  onJump: (screen: ScreenId, step?: number) => void
  /** 하늘 미리보기 */
  sky: SkyPhase | 'auto'
  autoPhase: SkyPhase
  onSkyChange: (sky: SkyPhase | 'auto') => void
  /** 통신 상태 미리보기 */
  signal: SignalPreview
  deviceOnline: boolean
  onSignalChange: (signal: SignalPreview) => void
}

const SKY_OPTIONS: SkyPhase[] = ['dawn', 'day', 'sunset', 'night']

/** 목업 아래 사용자 플로우 — 노드를 누르면 해당 화면으로 바로 이동 */
export default function FlowPanel({
  screen,
  regStep,
  onJump,
  sky,
  autoPhase,
  onSkyChange,
  signal,
  deviceOnline,
  onSignalChange,
}: Props) {
  const isActive = (n: FlowNode) => n.screen === screen && (n.step === undefined || n.step === regStep)

  return (
    <section className="flow" aria-labelledby="flow-title">
      <header className="flow-head">
        <h2 id="flow-title">사용자 플로우</h2>
        <p>화면 이름을 누르면 위 목업이 해당 화면으로 바뀌어요. 파랗게 표시된 곳이 현재 화면이에요.</p>
      </header>

      <div className="flow-row">
        <h3 id="sky-preview-title">홈 하늘 미리보기 (일출·일몰 기준)</h3>
        <div className="flow-nodes" role="radiogroup" aria-labelledby="sky-preview-title">
          <button
            type="button"
            role="radio"
            aria-checked={sky === 'auto'}
            className="flow-node"
            onClick={() => onSkyChange('auto')}
          >
            지금 시각 <span className="flow-pending">{SKY_PHASE_LABEL[autoPhase]}</span>
          </button>
          {SKY_OPTIONS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={sky === p}
              className="flow-node"
              onClick={() => onSkyChange(p)}
            >
              {SKY_PHASE_LABEL[p]}
            </button>
          ))}
        </div>
      </div>
      <div className="flow-row">
        <h3 id="signal-preview-title">통신 상태 미리보기 (먼바다 오프라인 보관)</h3>
        <div className="flow-nodes" role="radiogroup" aria-labelledby="signal-preview-title">
          <button
            type="button"
            role="radio"
            aria-checked={signal === 'auto'}
            className="flow-node"
            onClick={() => onSignalChange('auto')}
          >
            실제 연결 <span className="flow-pending">{deviceOnline ? '연결됨' : '끊김'}</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={signal === 'off'}
            className="flow-node"
            onClick={() => onSignalChange('off')}
          >
            전파 없음 (먼바다)
          </button>
        </div>
      </div>
      {FLOWS.map((row) => (
        <div className="flow-row" key={row.title}>
          <h3>{row.title}</h3>
          <ol className="flow-nodes">
            {row.nodes.map((n, i) => (
              <Fragment key={`${n.label}-${i}`}>
                {row.sequence && i > 0 && (
                  <li className="flow-arrow" aria-hidden="true">
                    →
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    className="flow-node"
                    aria-current={isActive(n) ? 'step' : undefined}
                    onClick={() => onJump(n.screen, n.step)}
                  >
                    {n.label}
                    {n.pending && <span className="flow-pending">준비 중</span>}
                  </button>
                </li>
              </Fragment>
            ))}
          </ol>
        </div>
      ))}
    </section>
  )
}

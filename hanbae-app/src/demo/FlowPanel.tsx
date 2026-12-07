import { Fragment } from 'react'
import type { ScreenId } from '../app/types'

interface FlowNode {
  label: string
  screen: ScreenId
  /** 최초 등록 단계 (0~2) */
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
      { label: '① 어선 정보', screen: 'initialRegistration', step: 0 },
      { label: '② 승선원 등록', screen: 'initialRegistration', step: 1 },
      { label: '③ 확인', screen: 'initialRegistration', step: 2 },
      { label: '신고 완료', screen: 'complete' },
    ],
  },
  {
    title: '승선원 변동 신고',
    sequence: true,
    nodes: [
      { label: '홈', screen: 'home' },
      { label: '변동 신고', screen: 'crewChange', pending: true },
    ],
  },
  {
    title: '하단 메뉴',
    nodes: [
      { label: '홈', screen: 'home' },
      { label: '승선원', screen: 'crew', pending: true },
      { label: '신고 이력', screen: 'history', pending: true },
      { label: '알림', screen: 'notifications', pending: true },
    ],
  },
]

interface Props {
  screen: ScreenId
  regStep: number
  onJump: (screen: ScreenId, step?: number) => void
}

/** 목업 아래 사용자 플로우 — 노드를 누르면 해당 화면으로 바로 이동 */
export default function FlowPanel({ screen, regStep, onJump }: Props) {
  const isActive = (n: FlowNode) => n.screen === screen && (n.step === undefined || n.step === regStep)

  return (
    <section className="flow" aria-labelledby="flow-title">
      <header className="flow-head">
        <h2 id="flow-title">사용자 플로우</h2>
        <p>화면 이름을 누르면 위 목업이 해당 화면으로 바뀌어요. 굵은 테두리가 현재 화면이에요.</p>
      </header>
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

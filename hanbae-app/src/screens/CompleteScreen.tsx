import Button from '../components/Button'
import Icon from '../components/Icon'
import { REPORT_TITLE } from '../app/constants'
import type { AppStore } from '../app/store'

export default function CompleteScreen({ store }: { store: AppStore }) {
  const { state, navigate } = store
  const s = state.lastSubmission

  if (!s) {
    return (
      <main className="screen screen-body stack">
        <p className="muted">표시할 신고가 없어요.</p>
        <Button onClick={() => navigate('home')}>홈으로 이동</Button>
      </main>
    )
  }

  return (
    <main className="screen">
      <div className="screen-body stack complete">
        <div className="complete-head" aria-live="polite">
          <span className="complete-check" aria-hidden="true">
            <Icon name="check" size={44} />
          </span>
          <span className="badge">{s.status}</span>
          <h1>{REPORT_TITLE[s.type]} 접수됐어요</h1>
          <p className="muted">처리 결과는 알림으로 알려드릴게요.</p>
        </div>
        <section className="card" aria-label="접수 정보">
          <dl className="rows">
            <div>
              <dt>접수번호</dt>
              <dd>{s.receiptNo}</dd>
            </div>
            <div>
              <dt>어선명</dt>
              <dd>{s.vesselName}</dd>
            </div>
            <div>
              <dt>{s.type === 'boarding' ? '오늘 승선 인원' : '등록 선원'}</dt>
              <dd>{s.crewCount}명</dd>
            </div>
            <div>
              <dt>처리 상태</dt>
              <dd>{s.status}</dd>
            </div>
          </dl>
        </section>
      </div>
      <div className="screen-footer">
        <Button onClick={() => navigate('home')}>홈으로 이동</Button>
        <Button variant="secondary" onClick={() => navigate('history')}>
          신고 이력 보기
        </Button>
      </div>
    </main>
  )
}

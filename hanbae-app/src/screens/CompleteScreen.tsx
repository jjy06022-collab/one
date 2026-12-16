import Button from '../components/Button'
import Icon from '../components/Icon'
import { REPORT_TITLE } from '../app/constants'
import CrewCard from '../components/CrewCard'
import type { AppStore } from '../app/store'

export default function CompleteScreen({ store }: { store: AppStore }) {
  const { state, navigate } = store
  const s = state.lastSubmission
  const aboard = state.crew.filter((m) => m.aboard)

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
          <h1>
            {s.type !== 'boarding'
              ? `${REPORT_TITLE[s.type]} 접수됐어요`
              : s.fixed
                ? '승선 명부를 고쳤어요'
                : '신고 완료, 출항해도 돼요'}
          </h1>
          <p className="muted">
            {s.type === 'boarding' ? '이 승선 명부가 해경 화면에 바로 보여요.' : '처리 결과는 알림으로 알려드릴게요.'}
          </p>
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
              <dt>{s.type === 'boarding' ? '승선 인원' : '등록 선원'}</dt>
              <dd>{s.crewCount}명</dd>
            </div>
            <div>
              <dt>처리 상태</dt>
              <dd>{s.status}</dd>
            </div>
          </dl>
        </section>
        {s.type === 'boarding' && (
          <section className="card" aria-labelledby="complete-crew">
            <h2 id="complete-crew">승선 명부</h2>
            <ul className="crew-list">
              {aboard.map((m) => (
                <CrewCard key={m.id} member={m} tag={m.daily ? { label: '오늘만', tone: 'gray' } : undefined} />
              ))}
            </ul>
          </section>
        )}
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

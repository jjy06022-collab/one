import Button from '../components/Button'
import { REPORT_TYPE_LABEL } from '../app/constants'
import type { AppStore } from '../app/store'

export default function HomeScreen({ store }: { store: AppStore }) {
  const { state, navigate } = store
  const { vessel, crew, reports, captain } = state
  const aboardCount = crew.filter((m) => m.aboard).length
  const recent = reports[0]

  return (
    <div className="screen">
      <header className="home-header">
        <img src="/hanbae_app_icon.svg" alt="한배" width={32} height={32} />
        <p>{captain ? `${captain.name} 선장님, 안녕하세요.` : '안녕하세요.'}</p>
      </header>

      <main className="screen-body stack">
        {/* 어선 정보 */}
        <section className="card" aria-labelledby="vessel-title">
          <h2 id="vessel-title">{vessel.name}</h2>
          <dl className="rows">
            <div>
              <dt>어선번호</dt>
              <dd>{vessel.number}</dd>
            </div>
            <div>
              <dt>주 출입항</dt>
              <dd>{vessel.port}</dd>
            </div>
            <div>
              <dt>현재 승선원</dt>
              <dd>{aboardCount}명</dd>
            </div>
            <div>
              <dt>총톤수</dt>
              <dd>{vessel.tonnage}</dd>
            </div>
            <div>
              <dt>신고 상태</dt>
              <dd>{vessel.reportStatus}</dd>
            </div>
          </dl>
        </section>

        {/* 핵심 기능 두 가지 — 동일 비중 */}
        <section className="action-grid" aria-label="신고하기">
          <button type="button" className="card action-card" onClick={() => navigate('initialRegistration')}>
            <strong>최초 승선원 등록</strong>
            <span>어선과 승선원을 처음 등록해요</span>
          </button>
          <button type="button" className="card action-card" onClick={() => navigate('crewChange')}>
            <strong>승선원 변동 신고</strong>
            <span>승선·하선 변경을 신고해요</span>
          </button>
        </section>

        {/* 최근 신고 */}
        <section className="card" aria-labelledby="recent-title">
          <h2 id="recent-title">최근 신고</h2>
          {recent ? (
            <dl className="rows">
              <div>
                <dt>신고 유형</dt>
                <dd>{REPORT_TYPE_LABEL[recent.type]}</dd>
              </div>
              <div>
                <dt>신고 날짜</dt>
                <dd>{recent.date}</dd>
              </div>
              <div>
                <dt>내용</dt>
                <dd>{recent.summary}</dd>
              </div>
              <div>
                <dt>처리 상태</dt>
                <dd>{recent.status}</dd>
              </div>
            </dl>
          ) : (
            <p className="muted">아직 신고 내역이 없어요.</p>
          )}
          <Button variant="secondary" onClick={() => navigate('history')}>
            신고 이력 보기
          </Button>
        </section>
      </main>
    </div>
  )
}

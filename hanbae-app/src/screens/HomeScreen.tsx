import Button from '../components/Button'
import Icon from '../components/Icon'
import { APP_ICON, REPORT_TYPE_LABEL } from '../app/constants'
import type { AppStore } from '../app/store'
import { SKY_PHASE_LABEL, formatClock, type SkyPhase, type SunTimes } from '../app/sky'

interface Props {
  store: AppStore
  skyPhase: SkyPhase
  sunTimes: SunTimes
}

export default function HomeScreen({ store, skyPhase, sunTimes }: Props) {
  const { state, navigate } = store
  const { vessel, crew, reports, captain } = state
  const aboardCount = crew.filter((m) => m.aboard).length
  const recent = reports[0]
  const skyIcon = ({ dawn: 'sunrise', day: 'sun', sunset: 'sunset', night: 'moon' } as const)[skyPhase]

  return (
    <div className="screen">
      <header className="home-header">
        <img src={APP_ICON} alt="한배" width={36} height={36} />
        {/* 하늘 상태 — 배경 변화의 의미를 글로도 전달 */}
        <p className="sky-pill">
          <Icon name={skyIcon} size={16} />
          <span>
            {vessel.port} · {SKY_PHASE_LABEL[skyPhase]}
          </span>
        </p>
      </header>
      <p className="home-greeting">
        {captain ? (
          <>
            <strong>{captain.name}</strong> 선장님,
          </>
        ) : (
          '선장님,'
        )}
        <br />
        오늘도 안전한 출항 되세요.
      </p>
      <dl className="sun-times" aria-label={`${vessel.port} 오늘 일출·일몰`}>
        <div>
          <dt>
            <Icon name="sunrise" size={18} />
            일출
          </dt>
          <dd>{formatClock(sunTimes.sunrise)}</dd>
        </div>
        <div>
          <dt>
            <Icon name="sunset" size={18} />
            일몰
          </dt>
          <dd>{formatClock(sunTimes.sunset)}</dd>
        </div>
      </dl>

      <main className="screen-body stack">
        {/* 어선 정보 */}
        <section className="card vessel-card" aria-labelledby="vessel-title">
          <div className="vessel-top">
            <span className="icon-circle">
              <Icon name="ship" />
            </span>
            <div>
              <h2 id="vessel-title">{vessel.name}</h2>
              <p>어선번호 {vessel.number}</p>
            </div>
          </div>
          <p className="vessel-count">
            <strong>{aboardCount}</strong>
            <span>명 승선 중</span>
          </p>
          <ul className="chips" aria-label="어선 상태">
            <li className="chip">{vessel.port}</li>
            <li className="chip">{vessel.tonnage}</li>
            <li className={`chip chip-dot ${vessel.reportStatus === '정상' ? 'chip-success' : ''}`}>
              신고 상태 {vessel.reportStatus}
            </li>
          </ul>
        </section>

        {/* 핵심 기능 두 가지 — 같은 크기 */}
        <section className="action-grid" aria-label="신고하기">
          <button type="button" className="action-card action-primary" onClick={() => navigate('initialRegistration')}>
            <span className="icon-circle">
              <Icon name="plus" />
            </span>
            <div>
              <strong>최초 승선원 등록</strong>
              <span>어선과 승선원을 처음 등록해요</span>
            </div>
          </button>
          <button type="button" className="action-card action-secondary" onClick={() => navigate('crewChange')}>
            <span className="icon-circle">
              <Icon name="swap" />
            </span>
            <div>
              <strong>승선원 변동 신고</strong>
              <span>승선·하선 변경을 신고해요</span>
            </div>
          </button>
        </section>

        {/* 최근 신고 */}
        <section className="card report-card" aria-labelledby="recent-title">
          <div className="card-head">
            <h2 id="recent-title">최근 신고</h2>
            {recent && <span className="chip chip-blue">{REPORT_TYPE_LABEL[recent.type]}</span>}
          </div>
          {recent ? (
            <>
              <p className="report-summary">{recent.summary}</p>
              <dl className="rows">
                <div>
                  <dt>신고 날짜</dt>
                  <dd>{recent.date}</dd>
                </div>
                <div>
                  <dt>처리 상태</dt>
                  <dd>{recent.status}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="empty">아직 신고 내역이 없어요.</p>
          )}
          <Button variant="secondary" onClick={() => navigate('history')}>
            신고 이력 보기
          </Button>
        </section>
      </main>
    </div>
  )
}

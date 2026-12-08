import Icon from '../components/Icon'
import SkyBackground from '../components/SkyBackground'
import { REPORT_TYPE_LABEL, STATUS_TONE } from '../app/constants'
import type { AppStore } from '../app/store'
import { SKY_PHASE_LABEL, formatClock, type SkyPhase, type SunTimes } from '../app/sky'

interface Props {
  store: AppStore
  skyPhase: SkyPhase
  sunTimes: SunTimes
  /** 글씨 크기 시트 열기 */
  onTextSize: () => void
  /** 122 긴급신고 시트 열기 */
  onEmergency: () => void
}

const SKY_ICON = { dawn: 'sunrise', day: 'sun', sunset: 'sunset', night: 'moon' } as const
const GREETING: Record<SkyPhase, string> = {
  dawn: '좋은 아침이에요',
  day: '오늘도 안전한 조업 되세요',
  sunset: '해가 지고 있어요',
  night: '편안한 밤 되세요',
}

/**
 * 홈 — 회색 바탕 위 카드 묶음.
 * 맨 위 하늘 카드(시간대별 하늘 + 승선 현황) → 긴급신고 → 신고하기 → 최근 신고
 */
export default function HomeScreen({ store, skyPhase, sunTimes, onTextSize, onEmergency }: Props) {
  const { state, navigate, online, waitingCount, sendableCount, arrive } = store
  const { voyage } = state
  const sending = sendableCount > 0
  const { vessel, crew, reports, captain } = state
  const aboardCount = crew.filter((m) => m.aboard).length
  const recent = reports[0]

  return (
    <div className="screen home">
      <header className="home-header">
        <p className="home-greeting">
          {captain ? `${captain.name} 선장님,` : '선장님,'}
          <br />
          {GREETING[skyPhase]}
        </p>
        <button type="button" className="text-size-btn" aria-label="글씨 크기" onClick={onTextSize}>
          <span aria-hidden="true">
            가<b>가</b>
          </span>
        </button>
      </header>

      <div className="home-body">
        {/* 하늘 카드 — 선적항의 지금 하늘 + 승선 현황 */}
        <section
          className={`sky-card ink-${skyPhase === 'day' ? 'dark' : 'light'}`}
          aria-labelledby="hero-vessel"
        >
          <SkyBackground phase={skyPhase} />
          <div className="sky-card-body">
            <p className="sky-card-label">
              <Icon name={SKY_ICON[skyPhase]} size={16} />
              {vessel.port} · {SKY_PHASE_LABEL[skyPhase]}
            </p>
            <h1 id="hero-vessel" className="hero-vessel">
              {vessel.name}
              <span>{vessel.number}</span>
            </h1>
            <p className="hero-count">
              <strong>{aboardCount}</strong>명 승선 중
            </p>
            <p className="hero-meta">
              <span className="hero-status">
                <Icon name={vessel.reportStatus === '정상' ? 'check' : 'bell'} size={14} />
                신고 상태 {vessel.reportStatus}
              </span>
              <span aria-hidden="true">·</span>
              <span>{vessel.tonnage}</span>
            </p>
            <p className="hero-meta">
              <span>일출 {formatClock(sunTimes.sunrise)}</span>
              <span aria-hidden="true">·</span>
              <span>일몰 {formatClock(sunTimes.sunset)}</span>
            </p>
          </div>
        </section>

        {/* 해상 사고 긴급신고 — 누르면 122 전화 버튼과 전파가 안 닿을 때 안내가 있는 시트가 열림 */}
        <button type="button" className="emergency-call" onClick={onEmergency} aria-label="해양경찰 긴급신고 122 열기">
          <span className="emergency-icon">
            <Icon name="phone" size={20} />
          </span>
          <span className="emergency-text">
            <strong>해양경찰 긴급신고</strong>
            <span>해상 사고·조난 시 바로 전화</span>
          </span>
          <span className="emergency-number">122</span>
        </button>

        {/* 전파가 없거나 보관한 신고가 있을 때만 — 신고는 그대로 쓸 수 있다는 안내 */}
        {(!online || waitingCount > 0) && (
          <section className="signal-card" aria-live="polite">
            <span className="signal-icon">
              <Icon name={sending ? 'wait' : !online ? 'nosignal' : 'ship'} size={20} />
            </span>
            <span className="signal-text">
              <strong>
                {waitingCount > 0 ? `보낼 신고 ${waitingCount}건 보관 중` : '지금은 전파가 없어요'}
              </strong>
              <span>
                {sending
                  ? '보내는 중이에요…'
                  : !online
                    ? '신고는 그대로 하세요. 전파가 잡히면 자동으로 보내요.'
                    : '출항 중이라 입항하면 자동으로 보내요.'}
              </span>
            </span>
          </section>
        )}

        {/* 출항·입항 — 출항 전에 명부와 실제 인원이 같은지 확인 */}
        <section className="card" aria-labelledby="voyage-title">
          <h2 id="voyage-title" className="card-title">
            출항·입항
          </h2>
          <div className="action-list">
            {voyage.status === 'port' ? (
              <button type="button" className="action-row" onClick={() => navigate('departureCheck')}>
                <span className="action-icon tone-blue">
                  <Icon name="ship" />
                </span>
                <span className="action-text">
                  <strong>출항 전 승선 확인</strong>
                  <span>명부대로 탔는지 확인하고 출항해요</span>
                </span>
                <Icon name="chevron" size={20} />
              </button>
            ) : (
              <div className="report-row">
                <span className="action-icon tone-teal">
                  <Icon name="ship" />
                </span>
                <span className="action-text">
                  <strong>출항 중 · {voyage.since} 출항</strong>
                  <span>출항 전 {voyage.crewCount}명 확인 완료</span>
                </span>
                <button type="button" className="toggle-btn" onClick={arrive}>
                  입항
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 핵심 기능 두 가지 — 같은 형태·같은 크기 */}
        <section className="card" aria-labelledby="actions-title">
          <h2 id="actions-title" className="card-title">
            신고하기
          </h2>
          <div className="action-list">
            <button type="button" className="action-row" onClick={() => navigate('initialRegistration')}>
              <span className="action-icon tone-blue">
                <Icon name="plus" />
              </span>
              <span className="action-text">
                <strong>최초 승선원 등록</strong>
                <span>어선과 승선원을 처음 등록해요</span>
              </span>
              <Icon name="chevron" size={20} />
            </button>
            <button type="button" className="action-row" onClick={() => navigate('crewChange')}>
              <span className="action-icon tone-teal">
                <Icon name="swap" />
              </span>
              <span className="action-text">
                <strong>승선원 변동 신고</strong>
                <span>승선·하선 변경을 신고해요</span>
              </span>
              <Icon name="chevron" size={20} />
            </button>
          </div>
        </section>

        {/* 최근 신고 */}
        <section className="card" aria-labelledby="recent-title">
          <div className="card-head">
            <h2 id="recent-title" className="card-title">
              최근 신고
            </h2>
            <button type="button" className="link-btn" onClick={() => navigate('history')}>
              전체 보기
              <Icon name="chevron" size={16} />
            </button>
          </div>
          {recent ? (
            <div className="report-row">
              <span className="action-icon tone-gray">
                <Icon name="doc" />
              </span>
              <span className="action-text">
                <strong>{recent.summary}</strong>
                <span>
                  {REPORT_TYPE_LABEL[recent.type]} · {recent.date}
                </span>
              </span>
              <span className={`status-badge${STATUS_TONE[recent.status]}`}>
                {recent.status}
              </span>
            </div>
          ) : (
            <p className="empty">아직 신고 내역이 없어요.</p>
          )}
        </section>
      </div>
    </div>
  )
}

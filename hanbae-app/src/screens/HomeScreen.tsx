import Icon from '../components/Icon'
import { REPORT_TYPE_LABEL } from '../app/constants'
import type { AppStore } from '../app/store'
import { SKY_PHASE_LABEL, formatClock, type SkyPhase, type SunTimes } from '../app/sky'

interface Props {
  store: AppStore
  skyPhase: SkyPhase
  sunTimes: SunTimes
  /** 글씨 크기 시트 열기 */
  onTextSize: () => void
}

const SKY_ICON = { dawn: 'sunrise', day: 'sun', sunset: 'sunset', night: 'moon' } as const
const GREETING: Record<SkyPhase, string> = {
  dawn: '좋은 아침이에요',
  day: '오늘도 안전한 조업 되세요',
  sunset: '해가 지고 있어요',
  night: '편안한 밤 되세요',
}

/**
 * 홈 — 하늘 위 큰 숫자(승선 인원) 히어로 + 아래에서 올라오는 흰 시트
 * 참고: 날씨 앱의 '큰 온도 + 한 줄 정보' 구성
 */
export default function HomeScreen({ store, skyPhase, sunTimes, onTextSize }: Props) {
  const { state, navigate } = store
  const { vessel, crew, reports, captain } = state
  const aboardCount = crew.filter((m) => m.aboard).length
  const recent = reports[0]

  return (
    <div className="screen home">
      <header className="home-header">
        <button type="button" className="text-size-btn" aria-label="글씨 크기" onClick={onTextSize}>
          <span aria-hidden="true">
            가<b>가</b>
          </span>
        </button>
        {/* 하늘 상태 — 배경 변화의 의미를 글로도 전달 */}
        <p className="home-sky-label">
          <Icon name={SKY_ICON[skyPhase]} size={16} />
          {vessel.port} · {SKY_PHASE_LABEL[skyPhase]}
        </p>
      </header>

      {/* 어선 요약 */}
      <section className="home-hero" aria-labelledby="hero-vessel">
        <p className="hero-greeting">
          {captain ? `${captain.name} 선장님, ` : ''}
          {GREETING[skyPhase]}
        </p>
        <h1 id="hero-vessel" className="hero-vessel">
          {vessel.name}
          <span>{vessel.number}</span>
        </h1>
        <p className="hero-count">
          <strong>{aboardCount}</strong>
          <span>명 승선 중</span>
        </p>
        <p className="hero-meta">
          <span>{vessel.port}</span>
          <span aria-hidden="true">·</span>
          <span>{vessel.tonnage}</span>
          <span aria-hidden="true">·</span>
          <span className="hero-status">
            <Icon name={vessel.reportStatus === '정상' ? 'check' : 'bell'} size={14} />
            신고 상태 {vessel.reportStatus}
          </span>
        </p>
        <p className="hero-meta">
          <span>일출 {formatClock(sunTimes.sunrise)}</span>
          <span aria-hidden="true">·</span>
          <span>일몰 {formatClock(sunTimes.sunset)}</span>
        </p>
      </section>

      <main className="home-sheet">
        {/* 해상 사고 긴급신고 — 누르면 기기 전화 화면에서 122 발신 확인 */}
        <a className="emergency-call" href="tel:122" aria-label="해양경찰 긴급신고 122에 전화하기">
          <span className="emergency-icon">
            <Icon name="phone" size={20} />
          </span>
          <span className="emergency-text">
            <strong>해양경찰 긴급신고</strong>
            <span>해상 사고·조난 시 바로 전화</span>
          </span>
          <span className="emergency-number">122</span>
        </a>

        {/* 핵심 기능 두 가지 — 같은 형태·같은 크기 */}
        <section aria-labelledby="actions-title">
          <h2 id="actions-title" className="sheet-title">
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
        <section aria-labelledby="recent-title">
          <div className="sheet-head">
            <h2 id="recent-title" className="sheet-title">
              최근 신고
            </h2>
            <button type="button" className="link-btn" onClick={() => navigate('history')}>
              신고 이력 보기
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
              <span className={`status-badge${recent.status === '처리 완료' ? ' is-done' : ''}`}>
                {recent.status === '처리 완료' && <Icon name="check" size={13} />}
                {recent.status}
              </span>
            </div>
          ) : (
            <p className="empty">아직 신고 내역이 없어요.</p>
          )}
        </section>
      </main>
    </div>
  )
}

import Icon from '../components/Icon'
import SkyBackground from '../components/SkyBackground'
import { REPORT_TYPE_LABEL, STATUS_TONE } from '../app/constants'
import { registeredCrew, type AppStore } from '../app/store'
import { SKY_PHASE_LABEL, formatClock, type SkyPhase, type SunTimes } from '../app/sky'

interface Props {
  store: AppStore
  skyPhase: SkyPhase
  sunTimes: SunTimes
  /** 글씨 크기 시트 열기 */
  onTextSize: () => void
  /** 119 긴급신고 시트 열기 */
  onEmergency: () => void
  /** 입항 확인 시트 열기 */
  onArrive: () => void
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
export default function HomeScreen({ store, skyPhase, sunTimes, onTextSize, onEmergency, onArrive }: Props) {
  const { state, navigate } = store
  const { voyage } = state
  const { vessel, crew, reports, captain } = state
  const atSea = voyage.status === 'sea'
  const registered = registeredCrew(crew)
  const crewCount = atSea ? crew.filter((m) => m.aboard).length : registered.length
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
              <strong>{crewCount}</strong>명 {atSea ? '승선 중' : '등록'}
            </p>
            <p className="hero-meta">
              <span className="hero-status">
                <Icon name={atSea ? 'check' : 'ship'} size={14} />
                {atSea ? '승선 신고 완료' : registered.length ? '출항 전' : '선원 등록 필요'}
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

        {/* 해상 사고 긴급신고 — 누르면 119 전화 버튼과 전파가 안 닿을 때 안내가 있는 시트가 열림 */}
        <button type="button" className="emergency-call" onClick={onEmergency} aria-label="해양사고 긴급신고 119 열기">
          <span className="emergency-icon">
            <Icon name="phone" size={20} />
          </span>
          <span className="emergency-text">
            <strong>해양사고 긴급신고</strong>
            <span>해상 사고·조난 시 바로 전화</span>
          </span>
          <span className="emergency-number">119</span>
        </button>

        {/* 출항·입항 — 나갈 때마다 온 사람만 체크하면 승선 신고가 됨 */}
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
                  <strong>출항 승선 체크</strong>
                  <span>나갈 때마다 온 사람만 체크해요</span>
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
                  <span>{voyage.crewCount}명 승선 신고 완료</span>
                </span>
                <button type="button" className="toggle-btn" onClick={onArrive}>
                  입항
                </button>
              </div>
            )}
            {atSea && (
              <button type="button" className="action-row" onClick={() => navigate('departureCheck')}>
                <span className="action-icon tone-gray">
                  <Icon name="crew" />
                </span>
                <span className="action-text">
                  <strong>탄 사람 고치기</strong>
                  <span>잘못 체크했으면 바로 고쳐요</span>
                </span>
                <Icon name="chevron" size={20} />
              </button>
            )}
          </div>
        </section>

        {/* 선원 명단 — 등록 전에는 최초 등록, 등록한 뒤에는 명단 관리만 보임. 출항 중에는 못 바꾸므로 숨김 */}
        {!atSea && (
          <section className="card" aria-labelledby="actions-title">
            <h2 id="actions-title" className="card-title">
              선원 명단
            </h2>
            <div className="action-list">
              {crew.length === 0 ? (
                <button type="button" className="action-row" onClick={() => navigate('initialRegistration')}>
                  <span className="action-icon tone-blue">
                    <Icon name="plus" />
                  </span>
                  <span className="action-text">
                    <strong>선원 명단 등록</strong>
                    <span>어선과 선원을 처음 한 번 등록해요</span>
                  </span>
                  <Icon name="chevron" size={20} />
                </button>
              ) : (
                <button type="button" className="action-row" onClick={() => navigate('crewChange')}>
                  <span className="action-icon tone-teal">
                    <Icon name="swap" />
                  </span>
                  <span className="action-text">
                    <strong>선원 명단 관리</strong>
                    <span>계속 일하는 선원을 넣고 빼요</span>
                  </span>
                  <Icon name="chevron" size={20} />
                </button>
              )}
            </div>
          </section>
        )}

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

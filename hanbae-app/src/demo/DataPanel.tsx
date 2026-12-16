import { INITIAL_REPORTS, NATIONALITIES } from '../app/constants'
import { registeredCrew } from '../app/store'
import type { AppState } from '../app/types'
import { SAMPLE_STATS } from './sampleStats'

interface Row {
  label: string
  /** 예시 + 목업에서 방금 쌓인 값 */
  value: number
  /** 목업에서 방금 쌓인 값 */
  live: number
}

/** 가로 막대 — 한 가지 값이라 색 하나, 값·비율은 글자로 */
function Bars({ rows, unit }: { rows: Row[]; unit: string }) {
  const max = Math.max(...rows.map((r) => r.value), 1)
  const total = rows.reduce((sum, r) => sum + r.value, 0) || 1
  return (
    <ul className="bars">
      {rows.map((r) => {
        const pct = ((r.value / total) * 100).toFixed(1)
        return (
          <li key={r.label} className="bar" title={`${r.label}: ${r.value.toLocaleString()}${unit} (${pct}%)`}>
            <span className="bar-label">{r.label}</span>
            <span className="bar-track" aria-hidden="true">
              <span className="bar-fill" style={{ width: `${(r.value / max) * 100}%` }} />
            </span>
            <span className="bar-value">
              {r.value.toLocaleString()}
              {unit} · {pct}%{r.live > 0 && <span className="bar-live">+{r.live}</span>}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * 목업 밖 기관용 패널 — 이 앱이 쌓는 데이터를 해경·정책 기관 관점에서 집계해 보여 줌
 * 가상 예시(어선 120척 · 6개월) 위에, 목업에서 한 신고가 바로 더해짐 (+N 표시)
 */
export default function DataPanel({ state }: { state: AppState }) {
  // 목업에서 새로 한 신고 (처음부터 있던 예시 신고는 제외)
  const liveReports = state.reports.slice(0, state.reports.length - INITIAL_REPORTS.length)

  // 선원 구분 — 출항 때마다 체크한 인원(연인원)
  const liveDaily = state.checks.reduce((s, c) => s + c.daily, 0)
  const liveRegular = state.checks.reduce((s, c) => s + c.crewCount - c.daily, 0)
  const kindRows: Row[] = [
    { label: '계속 일함', value: SAMPLE_STATS.boardings.regular + liveRegular, live: liveRegular },
    { label: '오늘만', value: SAMPLE_STATS.boardings.daily + liveDaily, live: liveDaily },
  ]
  const boardingTotal = kindRows[0].value + kindRows[1].value

  // 국적 — 예시 어선들 + 목업 어선에 등록된 선원
  const aboard = registeredCrew(state.crew)
  const nationRows: Row[] = NATIONALITIES.map((n) => {
    const live = aboard.filter((m) => m.nationality === n).length
    return { label: n, value: (SAMPLE_STATS.aboard[n] ?? 0) + live, live }
  }).filter((r) => r.value > 0)
  const crewTotal = nationRows.reduce((s, r) => s + r.value, 0)
  const foreign = crewTotal - (nationRows.find((r) => r.label === '한국')?.value ?? 0)

  // 출항 승선 체크 — 지난 출항과 탄 사람이 달라졌는지
  const liveChanged = state.checks.filter((c) => c.changed).length
  const liveSame = state.checks.length - liveChanged
  const checkRows: Row[] = [
    { label: '지난번과 같음', value: SAMPLE_STATS.checks.same + liveSame, live: liveSame },
    { label: '인원 바뀜', value: SAMPLE_STATS.checks.changed + liveChanged, live: liveChanged },
  ]
  const checkTotal = checkRows[0].value + checkRows[1].value

  return (
    <section className="data" aria-labelledby="data-title">
      <header className="data-head">
        <h2 id="data-title">
          이 앱이 쌓는 데이터
          <span className="data-tag">해경·정책 기관 관점 · 가상 예시</span>
        </h2>
        <p>
          어선 {SAMPLE_STATS.vessels}척이 {SAMPLE_STATS.months}개월 쓴 상황을 가정한 예시예요. 위 목업에서 신고하면 그
          값이 바로 더해져요(+숫자). 실제 통계가 아니에요.
        </p>
      </header>

      <dl className="data-kpis">
        <div className="data-kpi is-key">
          <dt>1순위 · 놓치지 않은 인원 변동</dt>
          <dd>{checkRows[1].value.toLocaleString()}건</dd>
          <small>
            승선 체크 {checkTotal.toLocaleString()}번 중 {((checkRows[1].value / checkTotal) * 100).toFixed(1)}% — 체크만으로
            명부에 바로 반영
          </small>
        </div>
        <div className="data-kpi">
          <dt>접수된 신고</dt>
          <dd>{(SAMPLE_STATS.reports + liveReports.length).toLocaleString()}건</dd>
          <small>최초 등록 + 승선 신고 + 명단 변경</small>
        </div>
        <div className="data-kpi">
          <dt>외국인 선원 비율</dt>
          <dd>{Math.round((foreign / crewTotal) * 100)}%</dd>
          <small>
            등록 {crewTotal.toLocaleString()}명 중 {foreign.toLocaleString()}명
          </small>
        </div>
        <div className="data-kpi">
          <dt>일일 선원 비율</dt>
          <dd>{((kindRows[1].value / boardingTotal) * 100).toFixed(1)}%</dd>
          <small>
            승선 {boardingTotal.toLocaleString()}명(연인원) 중 {kindRows[1].value.toLocaleString()}명
          </small>
        </div>
      </dl>

      <div className="data-grid">
        <section className="data-block" aria-labelledby="data-check">
          <h3 id="data-check">
            출항 승선 체크 결과 <span className="data-tag">1순위</span>
          </h3>
          <p>지난 출항과 탄 사람이 달라졌는지</p>
          <Bars rows={checkRows} unit="번" />
          <p className="data-use">
            <strong>1순위 활용 · 구조</strong> 명부가 실제로 탄 사람 그대로라 사고 때 해경이 명부만 보고 찾아야 할 인원과 신원을 바로
            확인해 수색 범위를 곧바로 정할 수 있어요. 인원이 자주 바뀌는 항구를 찾아 안내·점검 우선순위도 정해요.
          </p>
        </section>

        <section className="data-block" aria-labelledby="data-kind">
          <h3 id="data-kind">계속 일하는 선원 · 일일 선원</h3>
          <p>출항 때마다 체크한 인원을 모두 더한 수</p>
          <Bars rows={kindRows} unit="명" />
          <p className="data-use">
            <strong>활용</strong> 처음 타는 일일 선원이 많은 항구와 시기를 찾아 승선 전 안전교육을 먼저 챙겨요.
          </p>
        </section>

        <section className="data-block" aria-labelledby="data-nation">
          <h3 id="data-nation">등록 선원 국적</h3>
          <p>최초 등록과 명단 관리로 늘 최신으로 유지돼요</p>
          <Bars rows={nationRows} unit="명" />
          <p className="data-use">
            <strong>활용</strong> 통역·다국어 안전교육이 필요한 항구를 고르고, 사고 때 실제 승선자를 바로 확인해요.
          </p>
        </section>
      </div>

      <p className="data-privacy">
        이름·주민등록번호·연락처는 집계에 쓰지 않아요. 국적·직책·업종·항구·날짜처럼 누구인지 알 수 없는 값만 모아
        통계로 써요.
      </p>
    </section>
  )
}

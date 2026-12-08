import { DISEMBARK_REASONS, INITIAL_REPORTS, NATIONALITIES } from '../app/constants'
import type { AppState } from '../app/types'
import { DELAY_BUCKETS, SAMPLE_STATS, delayBucket } from './sampleStats'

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

const formatMinutes = (min: number) => {
  const m = Math.round(min)
  return m < 60 ? `${m}분` : `${Math.floor(m / 60)}시간 ${m % 60}분`
}

/**
 * 목업 밖 기관용 패널 — 이 앱이 쌓는 데이터를 해경·정책 기관 관점에서 집계해 보여 줌
 * 가상 예시(어선 120척 · 6개월) 위에, 목업에서 한 신고·하선이 바로 더해짐 (+N 표시)
 */
export default function DataPanel({ state }: { state: AppState }) {
  // 목업에서 새로 한 신고 (처음부터 있던 예시 신고는 제외)
  const liveReports = state.reports.slice(0, state.reports.length - INITIAL_REPORTS.length)
  const liveSent = liveReports.filter((r) => r.status !== '전송 대기')
  const liveWaiting = liveReports.length - liveSent.length

  // 하선 사유
  const reasonRows: Row[] = DISEMBARK_REASONS.map((reason) => {
    const live = state.disembarks.filter((d) => d.reason === reason).length
    return { label: reason, value: SAMPLE_STATS.reasons[reason] + live, live }
  })
  const disembarkTotal = reasonRows.reduce((s, r) => s + r.value, 0)
  const runaway = reasonRows.find((r) => r.label === '연락 두절')!.value

  // 국적 — 예시 어선들 + 목업 어선의 지금 승선원
  const aboard = state.crew.filter((m) => m.aboard)
  const nationRows: Row[] = NATIONALITIES.map((n) => {
    const live = aboard.filter((m) => m.nationality === n).length
    return { label: n, value: (SAMPLE_STATS.aboard[n] ?? 0) + live, live }
  }).filter((r) => r.value > 0)
  const crewTotal = nationRows.reduce((s, r) => s + r.value, 0)
  const foreign = crewTotal - (nationRows.find((r) => r.label === '한국')?.value ?? 0)

  // 보관했다가 보낸 신고의 지연 시간
  const liveDelays = DELAY_BUCKETS.map(() => 0)
  let liveDelayedMinutes = 0
  let liveDelayed = 0
  for (const r of liveSent) {
    if (r.queuedAt && r.sentAt) {
      const min = (r.sentAt - r.queuedAt) / 60000
      liveDelays[delayBucket(min)]++
      liveDelayedMinutes += min
      liveDelayed++
    } else liveDelays[0]++
  }
  const delayRows: Row[] = DELAY_BUCKETS.map((label, i) => ({
    label,
    value: SAMPLE_STATS.delays[i] + liveDelays[i],
    live: liveDelays[i],
  }))
  const delayedCount = delayRows.slice(1).reduce((s, r) => s + r.value, 0)
  const avgDelay = (SAMPLE_STATS.delayedMinutes + liveDelayedMinutes) / (delayedCount || 1)

  // 출항 전 승선 확인
  const liveMatched = state.checks.filter((c) => c.matched).length
  const liveMismatched = state.checks.length - liveMatched
  const checkRows: Row[] = [
    { label: '명부와 일치', value: SAMPLE_STATS.checks.matched + liveMatched, live: liveMatched },
    { label: '불일치 발견', value: SAMPLE_STATS.checks.mismatched + liveMismatched, live: liveMismatched },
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
          <dt>1순위 · 출항 전 바로잡은 불일치</dt>
          <dd>{checkRows[1].value.toLocaleString()}건</dd>
          <small>
            출항 전 확인 {checkTotal.toLocaleString()}번 중 {((checkRows[1].value / checkTotal) * 100).toFixed(1)}% — 사고 전에 명부를
            맞춤
          </small>
        </div>
        <div className="data-kpi">
          <dt>접수된 신고</dt>
          <dd>{(SAMPLE_STATS.reports + liveSent.length).toLocaleString()}건</dd>
          <small>{liveWaiting > 0 ? `전송 대기 ${liveWaiting}건은 보낸 뒤에 더해져요` : '최초 등록 + 변동 신고'}</small>
        </div>
        <div className="data-kpi">
          <dt>외국인 선원 비율</dt>
          <dd>{Math.round((foreign / crewTotal) * 100)}%</dd>
          <small>
            승선 중 {crewTotal.toLocaleString()}명 중 {foreign.toLocaleString()}명
          </small>
        </div>
        <div className="data-kpi">
          <dt>하선 중 연락 두절</dt>
          <dd>{((runaway / disembarkTotal) * 100).toFixed(1)}%</dd>
          <small>
            하선 {disembarkTotal.toLocaleString()}명 중 {runaway}명 · 이탈 의심
          </small>
        </div>
        <div className="data-kpi">
          <dt>보관 후 전송 평균 지연</dt>
          <dd>{formatMinutes(avgDelay)}</dd>
          <small>전파가 없어 늦게 들어간 신고 {delayedCount}건 기준</small>
        </div>
      </dl>

      <div className="data-grid">
        <section className="data-block" aria-labelledby="data-check">
          <h3 id="data-check">
            출항 전 승선 확인 결과 <span className="data-tag">1순위</span>
          </h3>
          <p>명부(신고한 인원)와 실제로 탄 사람이 같았는지</p>
          <Bars rows={checkRows} unit="번" />
          <p className="data-use">
            <strong>1순위 활용 · 구조</strong> 명부가 실제와 같으면 사고 때 해경이 명부만 보고 찾아야 할 인원과 신원을 바로
            확인해 수색 범위를 곧바로 정할 수 있어요. 신고 8명·실제 11명 같은 혼선을 출항 전에 막아요.
          </p>
        </section>

        <section className="data-block" aria-labelledby="data-reason">
          <h3 id="data-reason">하선 사유</h3>
          <p>변동 신고 때 선장이 고른 사유 · 해경 서식에는 없는 칸</p>
          <Bars rows={reasonRows} unit="명" />
          <p className="data-use">
            <strong>활용</strong> 연락 두절이 많은 업종·항구·시기를 찾아 외국인 선원 이탈 예방 상담과 고용 정책의 근거로
            써요.
          </p>
        </section>

        <section className="data-block" aria-labelledby="data-nation">
          <h3 id="data-nation">지금 승선 중인 선원 국적</h3>
          <p>최초 등록·변동 신고로 늘 최신 명부가 유지돼요</p>
          <Bars rows={nationRows} unit="명" />
          <p className="data-use">
            <strong>활용</strong> 통역·다국어 안전교육이 필요한 항구를 고르고, 사고 때 실제 승선자를 바로 확인해요.
          </p>
        </section>

        <section className="data-block" aria-labelledby="data-delay">
          <h3 id="data-delay">신고가 들어가기까지 걸린 시간</h3>
          <p>전파가 없어 휴대폰에 보관했다가 보낸 신고 포함</p>
          <Bars rows={delayRows} unit="건" />
          <p className="data-use">
            <strong>활용</strong> 오래 늦은 신고가 많은 항구·업종은 통신 사각지대예요. 통신 장비 지원 우선순위를 정하는
            근거가 돼요.
          </p>
        </section>
      </div>

      <p className="data-privacy">
        이름·주민등록번호·연락처는 집계에 쓰지 않아요. 사유·국적·직책·업종·항구·날짜처럼 누구인지 알 수 없는 값만 모아
        통계로 써요.
      </p>
    </section>
  )
}

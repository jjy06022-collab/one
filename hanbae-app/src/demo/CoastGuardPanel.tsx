import { useState } from 'react'
import type { AppState } from '../app/types'
import { birthYearFromId, maskPhone } from '../app/utils'
import { SAMPLE_VESSELS, type SampleRosterRow } from './coastGuardSample'

/** 해경 화면에서 한 척을 보여 줄 때 쓰는 공통 모양 */
interface CgVessel {
  id: string
  name: string
  number: string
  port: string
  fishery: string
  since?: string
  checkedAt?: string
  roster: SampleRosterRow[]
  /** 선장 휴대폰에 보관 중인(입항 뒤 보낼) 신고 수 */
  held: number
  live: boolean
}

const LIVE_ID = 'live'

/**
 * 목업 밖 해경 상황실 패널 — 한배는 해경 시스템을 대신하지 않고, 선장이 낸 명부와
 * 출항 전 확인 결과를 해경이 바로 꺼내 볼 수 있게 이어 줌 (해경과 공존)
 * 목업 어선은 위에서 한 출항·입항·신고가 바로 반영되고, 나머지 어선은 가상 예시
 */
export default function CoastGuardPanel({ state }: { state: AppState }) {
  const [selectedId, setSelectedId] = useState(LIVE_ID)
  const [incident, setIncident] = useState(false)

  const atSea = state.voyage.status === 'sea'
  const liveVessel: CgVessel = {
    id: LIVE_ID,
    name: state.vessel.name,
    number: state.vessel.number,
    port: state.vessel.port,
    fishery: state.vessel.fishery ?? '-',
    since: atSea ? state.voyage.since : undefined,
    // 출항은 출항 전 확인에서 명부와 같을 때만 할 수 있음
    checkedAt: atSea ? state.voyage.since : undefined,
    roster: state.crew
      .filter((m) => m.aboard)
      .map((m) => ({
        role: m.role,
        name: m.name,
        nationality: m.nationality,
        birthYear: m.idType === '여권번호' ? null : birthYearFromId(m.idNumber),
        phone: m.phone ?? '',
      })),
    held: state.reports.filter((r) => r.status === '전송 대기').length,
    live: true,
  }
  const vessels: CgVessel[] = [liveVessel, ...SAMPLE_VESSELS.map((v) => ({ ...v, held: 0, live: false }))]
  const selected = vessels.find((v) => v.id === selectedId) ?? liveVessel
  const atSeaCount = vessels.filter((v) => v.since).length

  function select(id: string) {
    setSelectedId(id)
    setIncident(false)
  }

  return (
    <section className="cg" aria-labelledby="cg-title">
      <header className="data-head">
        <h2 id="cg-title">
          해경 상황실 화면 — 한배와 함께 쓰기
          <span className="data-tag">해경 쪽 화면 · 목업 어선만 실제 연동</span>
        </h2>
        <p>
          한배는 해경 시스템을 대신하지 않아요. 선장이 낸 명부와 출항 전 확인 결과를 해경이 사고 때 바로 꺼내 볼 수 있게
          이어 줘요. <strong>위치는 V-Pass(어선위치발신장치), 명부는 한배</strong> — 해경이 이미 쓰는 시스템에 사람 정보를 더하는 방식이에요. 위 목업에서 출항·입항·신고하면 <strong>{state.vessel.name}</strong>에 바로 반영돼요.
        </p>
      </header>

      <div className="cg-body">
        <div className="cg-list">
          <h3>
            관할 어선 <span className="cg-count">출항 중 {atSeaCount}척</span>
          </h3>
          <ul>
            {vessels.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  className="cg-vessel"
                  aria-pressed={v.id === selected.id}
                  onClick={() => select(v.id)}
                >
                  <span className="cg-vessel-top">
                    <strong>{v.name}</strong>
                    {v.live && <span className="cg-chip is-live">목업 연동</span>}
                  </span>
                  <span className="cg-vessel-meta">
                    {v.port} · {v.since ? `출항 중 ${v.since}` : '정박'} · {v.roster.length}명
                  </span>
                  <span className={`cg-trust${v.checkedAt ? ' is-ok' : ''}`}>
                    {v.checkedAt ? '출항 전 확인 일치' : v.since ? '출항 전 확인 기록 없음' : '정박 중'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="cg-detail" aria-live="polite">
          <div className="cg-detail-head">
            <div>
              <h3>{selected.name}</h3>
              <p>
                {selected.number} · {selected.port} · {selected.fishery}
              </p>
            </div>
            <button
              type="button"
              className={`cg-incident-btn${incident ? ' is-on' : ''}`}
              aria-pressed={incident}
              onClick={() => setIncident((on) => !on)}
            >
              {incident ? '사고 가정 끄기' : '이 어선 사고 접수 가정'}
            </button>
          </div>

          {incident && <Incident vessel={selected} />}

          <dl className="cg-facts">
            <div>
              <dt>운항</dt>
              <dd>{selected.since ? `출항 중 · ${selected.since} 출항` : '정박 중'}</dd>
            </div>
            <div>
              <dt>위치</dt>
              <dd>{selected.since ? 'V-Pass로 수신 중' : selected.port}</dd>
            </div>
            <div>
              <dt>신고 명부</dt>
              <dd>{selected.roster.length}명</dd>
            </div>
            <div>
              <dt>출항 전 승선 확인</dt>
              <dd className={selected.checkedAt ? 'is-ok' : 'is-warn'}>
                {selected.checkedAt
                  ? `명부 ${selected.roster.length}명 = 실제 ${selected.roster.length}명 · ${selected.checkedAt}`
                  : selected.since
                    ? '기록 없음 — 실제 인원 확인 필요'
                    : '출항하면 확인 결과가 올라와요'}
              </dd>
            </div>
          </dl>

          {selected.held > 0 && (
            <p className="cg-note">
              선장 휴대폰에 보관 중인 신고 {selected.held}건 — 출항 중 변동 신고는 받지 않으므로 지금 명부는 출항 때
              확인한 그대로예요. 입항하면 자동으로 들어와요.
            </p>
          )}

          <table className="cg-table">
            <caption>승선원 명부 (구조 목적 열람)</caption>
            <thead>
              <tr>
                <th scope="col">직책</th>
                <th scope="col">성명</th>
                <th scope="col">국적</th>
                <th scope="col">출생</th>
                <th scope="col">연락처</th>
              </tr>
            </thead>
            <tbody>
              {selected.roster.map((m, i) => (
                <tr key={`${m.name}-${i}`}>
                  <td>{m.role}</td>
                  <th scope="row">{m.name}</th>
                  <td>{m.nationality}</td>
                  <td>{m.birthYear ? `${m.birthYear}년` : '-'}</td>
                  <td>{m.phone ? maskPhone(m.phone) : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="cg-privacy">명부는 사고·수색 때만 열람하고, 누가 언제 열람했는지 기록으로 남겨요.</p>
        </div>
      </div>
    </section>
  )
}

/** 사고 접수를 가정했을 때 — 명부를 믿을 수 있는지에 따라 첫 대응이 달라짐 */
function Incident({ vessel }: { vessel: CgVessel }) {
  const n = vessel.roster.length
  const nations = [...new Set(vessel.roster.map((m) => m.nationality))]
  const foreign = nations.filter((x) => x !== '한국')

  if (!vessel.since) {
    return (
      <div className="cg-incident is-port" role="status">
        <strong>정박 중인 어선이에요</strong>
        <span>출항 기록이 없어 바다에 나간 인원이 없어요. 항구 쪽 확인부터 해 주세요.</span>
      </div>
    )
  }
  if (vessel.checkedAt) {
    return (
      <div className="cg-incident is-ok" role="status">
        <strong>찾아야 할 인원 {n}명 확정</strong>
        <span>
          {vessel.checkedAt}에 선장이 명부와 실제 인원이 같다고 확인하고 출항했어요. 명부대로 바로 수색 인원·범위를
          정해요.
        </span>
        {foreign.length > 0 && <span>통역 준비: {foreign.join(', ')}</span>}
      </div>
    )
  }
  return (
    <div className="cg-incident is-warn" role="status">
      <strong>명부 {n}명 — 실제 인원은 아직 모름</strong>
      <span>
        출항 전 확인 기록이 없어요. 선주·수협·가족에게 전화해 실제로 탄 사람부터 확인해야 해요(신고 8명·실제 11명 같은
        혼선).
      </span>
    </div>
  )
}

import { useState } from 'react'
import Button from '../components/Button'
import ConsentCheck from '../components/ConsentCheck'
import Field, { SelectField } from '../components/Field'
import Header from '../components/Header'
import Stepper from '../components/Stepper'
import CrewCard from '../components/CrewCard'
import CrewAddForm from '../components/CrewAddForm'
import { DISEMBARK_REASONS, FISHERY_TYPES } from '../app/constants'
import { describeChange, type AppStore } from '../app/store'
import { checkCrewList, digitsOnly, sameId } from '../app/utils'
import type { CrewChange, CrewInput, CrewMember, DisembarkReason } from '../app/types'

const STEPS = ['변동 선택', '확인'] as const

/** 플로우 패널에서 2단계로 바로 올 때 쓰는 예시 변동 */
const SAMPLE_ADDED: CrewInput[] = [
  { name: '뜨란 ○○', role: '갑판원', nationality: '베트남', idType: '외국인등록번호', idNumber: '960718-5000000', address: '제주특별자치도 제주시 한림읍 ○○길 8' },
]

/**
 * 승선원 변동 신고 — ① 하선·재승선 표시 + 새 승선원 추가 + 업종·평균조업일수 변경 → ② 확인 → 제출
 * 해양경찰청 인터넷 승선원변동신고(coss.kcg.go.kr)의 검사 규칙을 따름:
 * 선장은 하선 불가 · 선장 1명 · 같은 선원 중복 불가 · 최대승선인원 이하
 * 승선 여부를 뒤집을 사람만 `toggled`에 담음
 */
export default function CrewChangeScreen({ store }: { store: AppStore }) {
  const { state, navigate, showToast, submitCrewChange, setRegStep } = store
  const step = state.regStep
  const prefill = state.demo.prefill

  const [toggled, setToggled] = useState<string[]>(() => {
    // 출항 전 확인에서 안 탄 사람은 하선으로 미리 표시
    if (state.changeDraft.length) return state.changeDraft
    if (!prefill) return []
    const last = state.crew.filter((m) => m.aboard).at(-1)
    return last ? [last.id] : []
  })
  const [added, setAdded] = useState<CrewInput[]>(() => (prefill ? SAMPLE_ADDED : []))
  /** 새로 타는 사람의 개인정보 동의 확인 */
  const [consent, setConsent] = useState(false)
  // 하선 사유 (승선원 id → 사유) — 예시로 바로 올 때는 계약 만료
  const [reasons, setReasons] = useState<Record<string, DisembarkReason>>(() =>
    prefill && toggled[0] ? { [toggled[0]]: '계약 만료' } : {},
  )
  // 업종·평균조업일수 — 바뀐 경우에만 신고 내용에 들어감
  const [fishery, setFishery] = useState(state.vessel.fishery ?? '')
  const [avgDays, setAvgDays] = useState(String(state.vessel.avgFishingDays ?? ''))
  const maxCrew = state.vessel.maxCrew

  const isToggled = (m: CrewMember) => toggled.includes(m.id)
  const willBeAboard = (m: CrewMember) => m.aboard !== isToggled(m)

  const disembark = state.crew.filter((m) => m.aboard && isToggled(m))
  const reboard = state.crew.filter((m) => !m.aboard && isToggled(m))
  const fisheryChanged = fishery !== '' && fishery !== state.vessel.fishery
  const avgDaysNum = Number(avgDays)
  const avgDaysChanged = avgDays !== '' && avgDaysNum !== state.vessel.avgFishingDays
  const change: CrewChange = {
    disembark: disembark.map((m) => m.id),
    reboard: reboard.map((m) => m.id),
    reasons: Object.fromEntries(disembark.filter((m) => reasons[m.id]).map((m) => [m.id, reasons[m.id]])),
    added,
    ...(fisheryChanged && { fishery }),
    ...(avgDaysChanged && { avgFishingDays: avgDaysNum }),
  }
  const afterList = [...state.crew.filter(willBeAboard), ...added]
  const beforeCount = state.crew.filter((m) => m.aboard).length
  const afterCount = state.crew.filter(willBeAboard).length + added.length
  const changeCount = disembark.length + reboard.length + added.length + Number(fisheryChanged) + Number(avgDaysChanged)

  // 승선 중인 사람을 먼저, 하선한 사람은 아래에
  const ordered = [...state.crew.filter((m) => m.aboard), ...state.crew.filter((m) => !m.aboard)]

  function goTo(next: number) {
    setRegStep(next)
    document.querySelector('.viewport')?.scrollTo(0, 0)
  }

  function toggle(m: CrewMember) {
    setToggled((prev) => (prev.includes(m.id) ? prev.filter((id) => id !== m.id) : [...prev, m.id]))
  }

  function addCrew(member: CrewInput) {
    // 해경 시스템처럼 같은 선원을 두 번 넣지 않음 — 하선한 사람은 명단에서 '승선'으로
    const existing = state.crew.find((m) => sameId(m.idNumber, member.idNumber))
    const duplicate = existing
      ? existing.aboard
        ? '이미 승선 중인 선원이에요.'
        : `${existing.name} 님은 명단에 있어요. 현재 명단에서 '승선'을 눌러 주세요.`
      : added.some((m) => sameId(m.idNumber, member.idNumber))
        ? '이미 추가한 선원이에요.'
        : null
    if (duplicate) {
      showToast(duplicate, 'error')
      return false
    }
    setAdded((prev) => [...prev, member])
    showToast(`${member.name} 님을 승선 예정에 추가했어요.`)
  }

  function next() {
    if (changeCount === 0) return showToast('변동 내용을 1건 이상 선택해 주세요.', 'error')
    if (afterCount === 0) return showToast('승선원이 1명 이상 남아 있어야 해요.', 'error')
    const noReason = disembark.find((m) => !reasons[m.id])
    if (noReason) return showToast(`${noReason.name} 님의 하선 사유를 골라 주세요.`, 'error')
    if (avgDays !== '' && (!Number.isInteger(avgDaysNum) || avgDaysNum < 1 || avgDaysNum > 365))
      return showToast('평균조업일수를 일 단위 숫자로 입력해 주세요.', 'error')
    const problem = checkCrewList(afterList, maxCrew)
    if (problem) return showToast(problem, 'error')
    goTo(1)
  }

  // 변동 신고는 출항 전에 — 출항 중에는 해경도 받지 않음
  if (state.voyage.status === 'sea') {
    return (
      <div className="screen">
        <Header title="승선원 변동 신고" onBack={() => navigate('home')} />
        <div className="screen-body stack">
          <p className="empty">출항 중에는 변동 신고를 받지 않아요. 입항한 뒤, 다음 출항 전에 신고해 주세요.</p>
          <Button onClick={() => navigate('home')}>홈으로 이동</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen">
      <Header title="승선원 변동 신고" onBack={() => (step === 0 ? navigate('home') : goTo(0))} />
      <div className="screen-body stack">
        <Stepper steps={STEPS} current={step} />

        {step === 0 && (
          <>
            <h2 className="section-title">누가 타고 내리나요?</h2>
            {state.changeDraft.length > 0 && (
              <p className="info-note" role="note">
                출항 전 확인에서 안 탄 사람을 하선으로 표시해 두었어요. 명부에 없는 사람이 탔다면 아래에서 추가해 주세요.
              </p>
            )}

            <section className="card" aria-labelledby="current-title">
              <div className="card-head">
                <h2 id="current-title">현재 명단</h2>
                <span className="chip chip-blue">
                  승선 {beforeCount}명{maxCrew ? ` / 최대 ${maxCrew}명` : ''}
                </span>
              </div>
              {ordered.length === 0 ? (
                <p className="empty">등록된 승선원이 없어요.</p>
              ) : (
                <ul className="crew-list">
                  {ordered.map((m) => {
                    const on = isToggled(m)
                    // 해경 시스템과 같이 승선 중인 선장은 하선(삭제)할 수 없음
                    const lockedCaptain = m.aboard && m.role === '선장'
                    const tag = on
                      ? m.aboard
                        ? ({ label: '하선 예정', tone: 'red' } as const)
                        : ({ label: '승선 예정', tone: 'blue' } as const)
                      : m.aboard
                        ? undefined
                        : ({ label: '하선', tone: 'gray' } as const)
                    return (
                      <CrewCard
                        key={m.id}
                        member={m}
                        tag={tag}
                        muted={!willBeAboard(m)}
                        action={
                          !lockedCaptain && (
                          <button
                            type="button"
                            className={`toggle-btn${on ? ' is-on' : ''}`}
                            aria-pressed={on}
                            aria-label={`${m.name} ${on ? '변동 취소' : m.aboard ? '하선' : '다시 승선'}`}
                            onClick={() => toggle(m)}
                          >
                            {on ? '취소' : m.aboard ? '하선' : '승선'}
                          </button>
                          )
                        }
                      />
                    )
                  })}
                </ul>
              )}
            </section>

            {disembark.length > 0 && (
              <section className="card form" aria-labelledby="reason-title">
                <div>
                  <h2 id="reason-title">하선 사유</h2>
                  <p className="muted">내리는 이유를 골라 주세요. 이름 없이 통계로만 쓰여요.</p>
                </div>
                {disembark.map((m) => (
                  <SelectField
                    key={m.id}
                    label={`${m.name} · ${m.role}`}
                    options={DISEMBARK_REASONS}
                    placeholder="사유 선택"
                    value={reasons[m.id] ?? ''}
                    onChange={(e) => setReasons((prev) => ({ ...prev, [m.id]: e.target.value as DisembarkReason }))}
                  />
                ))}
              </section>
            )}

            {added.length > 0 && (
              <section className="card" aria-labelledby="added-title">
                <div className="card-head">
                  <h2 id="added-title">새로 타는 승선원</h2>
                  <span className="chip chip-blue">{added.length}명</span>
                </div>
                <ul className="crew-list">
                  {added.map((m, i) => (
                    <CrewCard
                      key={`${m.name}-${i}`}
                      member={m}
                      tag={{ label: '승선 예정', tone: 'blue' }}
                      onRemove={() => setAdded((prev) => prev.filter((_, j) => j !== i))}
                    />
                  ))}
                </ul>
              </section>
            )}

            <CrewAddForm title="새 승선원 추가" onAdd={addCrew} onError={(m) => showToast(m, 'error')} />

            <section className="card form" aria-labelledby="fishery-title">
              <div>
                <h2 id="fishery-title">업종·평균조업일수</h2>
                <p className="muted">바뀐 경우에만 고쳐 주세요.</p>
              </div>
              <SelectField
                label="조업 업종"
                options={FISHERY_TYPES}
                placeholder="업종 선택"
                value={fishery}
                onChange={(e) => setFishery(e.target.value)}
              />
              <Field
                label="평균조업일수 (일)"
                inputMode="numeric"
                placeholder="예: 1"
                value={avgDays}
                onChange={(e) => setAvgDays(digitsOnly(e.target.value).slice(0, 3))}
              />
            </section>

            <Button onClick={next}>다음</Button>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="section-title">변동 내용을 확인해 주세요</h2>
            <section className="card" aria-label="변동 요약">
              <dl className="rows">
                <div>
                  <dt>어선명</dt>
                  <dd>{state.vessel.name}</dd>
                </div>
                <div>
                  <dt>변동 내용</dt>
                  <dd>{describeChange(change)}</dd>
                </div>
                {fisheryChanged && (
                  <div>
                    <dt>업종</dt>
                    <dd>
                      {state.vessel.fishery} → <strong className="text-blue">{fishery}</strong>
                    </dd>
                  </div>
                )}
                {avgDaysChanged && (
                  <div>
                    <dt>평균조업일수</dt>
                    <dd>
                      {state.vessel.avgFishingDays}일 → <strong className="text-blue">{avgDaysNum}일</strong>
                    </dd>
                  </div>
                )}
                <div>
                  <dt>승선 인원</dt>
                  <dd>
                    {beforeCount}명 → <strong className="text-blue">{afterCount}명</strong>
                  </dd>
                </div>
              </dl>
            </section>

            {(reboard.length > 0 || added.length > 0) && (
              <section className="card" aria-labelledby="on-title">
                <h2 id="on-title">승선</h2>
                <ul className="crew-list">
                  {reboard.map((m) => (
                    <CrewCard key={m.id} member={m} tag={{ label: '다시 승선', tone: 'blue' }} />
                  ))}
                  {added.map((m, i) => (
                    <CrewCard key={`${m.name}-${i}`} member={m} tag={{ label: '신규', tone: 'blue' }} />
                  ))}
                </ul>
              </section>
            )}

            {disembark.length > 0 && (
              <section className="card" aria-labelledby="off-title">
                <h2 id="off-title">하선</h2>
                <ul className="crew-list">
                  {disembark.map((m) => (
                    <CrewCard key={m.id} member={m} tag={{ label: `하선 · ${reasons[m.id]}`, tone: 'red' }} />
                  ))}
                </ul>
              </section>
            )}

            {added.length > 0 && <ConsentCheck count={added.length} checked={consent} onChange={setConsent} />}
            <div className="stack-sm">
              <Button
                onClick={() =>
                  added.length > 0 && !consent
                    ? showToast('새 승선원 개인정보 동의를 확인해 주세요.', 'error')
                    : submitCrewChange(change)
                }
              >
                변동 신고 제출
              </Button>
              <Button variant="secondary" onClick={() => goTo(0)}>
                변동 내용 수정하기
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

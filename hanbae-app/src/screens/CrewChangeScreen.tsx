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

const STEPS = ['변경 선택', '확인'] as const

/** 플로우 패널에서 2단계로 바로 올 때 쓰는 예시 변경 */
const SAMPLE_ADDED: CrewInput[] = [
  { name: '뜨란 ○○', role: '갑판원', nationality: '베트남', idType: '외국인등록번호', idNumber: '960718-5000000', address: '제주특별자치도 제주시 한림읍 ○○길 8' },
]

/**
 * 선원 명단 관리 — ① 그만둔 선원 빼기·다시 넣기 + 새 선원 추가 + 업종·평균조업일수 변경 → ② 확인 → 제출
 * 매일 누가 탔는지는 '오늘 승선 체크'에서 하고, 여기서는 우리 배 선원 명단 자체를 고침
 * 선장은 뺄 수 없음 · 선장 1명 · 같은 선원 중복 불가 (최대승선인원은 그날 탄 사람 기준이라 승선 체크에서 검사)
 * 명단 여부를 뒤집을 사람만 `toggled`에 담음
 */
export default function CrewChangeScreen({ store }: { store: AppStore }) {
  const { state, navigate, showToast, submitCrewChange, setRegStep } = store
  const step = state.regStep
  const prefill = state.demo.prefill

  const [toggled, setToggled] = useState<string[]>(() => {
    if (!prefill) return []
    const last = state.crew.filter((m) => !m.left).at(-1)
    return last ? [last.id] : []
  })
  const [added, setAdded] = useState<CrewInput[]>(() => (prefill ? SAMPLE_ADDED : []))
  /** 새 선원의 개인정보 동의 확인 */
  const [consent, setConsent] = useState(false)
  // 하선 사유 (승선원 id → 사유) — 예시로 바로 올 때는 계약 만료
  const [reasons, setReasons] = useState<Record<string, DisembarkReason>>(() =>
    prefill && toggled[0] ? { [toggled[0]]: '계약 만료' } : {},
  )
  // 업종·평균조업일수 — 바뀐 경우에만 신고 내용에 들어감
  const [fishery, setFishery] = useState(state.vessel.fishery ?? '')
  const [avgDays, setAvgDays] = useState(String(state.vessel.avgFishingDays ?? ''))

  const isToggled = (m: CrewMember) => toggled.includes(m.id)
  const willBeListed = (m: CrewMember) => !m.left !== isToggled(m)

  const disembark = state.crew.filter((m) => !m.left && isToggled(m))
  const reboard = state.crew.filter((m) => m.left && isToggled(m))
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
  const afterList = [...state.crew.filter(willBeListed), ...added]
  const beforeCount = state.crew.filter((m) => !m.left).length
  const afterCount = state.crew.filter(willBeListed).length + added.length
  const changeCount = disembark.length + reboard.length + added.length + Number(fisheryChanged) + Number(avgDaysChanged)

  // 명단에 있는 사람을 먼저, 그만둔 사람은 아래에
  const ordered = [...state.crew.filter((m) => !m.left), ...state.crew.filter((m) => m.left)]

  function goTo(next: number) {
    setRegStep(next)
    document.querySelector('.viewport')?.scrollTo(0, 0)
  }

  function toggle(m: CrewMember) {
    setToggled((prev) => (prev.includes(m.id) ? prev.filter((id) => id !== m.id) : [...prev, m.id]))
  }

  function addCrew(member: CrewInput) {
    // 같은 선원을 두 번 넣지 않음 — 그만둔 사람은 명단에서 '다시 넣기'로
    const existing = state.crew.find((m) => sameId(m.idNumber, member.idNumber))
    const duplicate = existing
      ? existing.aboard
        ? '이미 명단에 있는 선원이에요.'
        : `${existing.name} 님은 그만둔 선원이에요. 명단에서 '다시 넣기'를 눌러 주세요.`
      : added.some((m) => sameId(m.idNumber, member.idNumber))
        ? '이미 추가한 선원이에요.'
        : null
    if (duplicate) {
      showToast(duplicate, 'error')
      return false
    }
    setAdded((prev) => [...prev, member])
    showToast(`${member.name} 님을 추가했어요.`)
  }

  function next() {
    if (changeCount === 0) return showToast('바꿀 내용을 1건 이상 골라 주세요.', 'error')
    if (afterCount === 0) return showToast('선원이 1명 이상 남아 있어야 해요.', 'error')
    const noReason = disembark.find((m) => !reasons[m.id])
    if (noReason) return showToast(`${noReason.name} 님을 빼는 이유를 골라 주세요.`, 'error')
    if (avgDays !== '' && (!Number.isInteger(avgDaysNum) || avgDaysNum < 1 || avgDaysNum > 365))
      return showToast('평균조업일수를 일 단위 숫자로 입력해 주세요.', 'error')
    const problem = checkCrewList(afterList)
    if (problem) return showToast(problem, 'error')
    goTo(1)
  }

  // 출항 중에는 명단을 바꾸지 않음
  if (state.voyage.status === 'sea') {
    return (
      <div className="screen">
        <Header title="선원 명단 관리" onBack={() => navigate('home')} />
        <div className="screen-body stack">
          <p className="empty">출항 중에는 명단을 바꿀 수 없어요. 입항한 뒤에 고쳐 주세요.</p>
          <Button onClick={() => navigate('home')}>홈으로 이동</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen">
      <Header title="선원 명단 관리" onBack={() => (step === 0 ? navigate('home') : goTo(0))} />
      <div className="screen-body stack">
        <Stepper steps={STEPS} current={step} />

        {step === 0 && (
          <>
            <h2 className="section-title">우리 배 선원이 바뀌었나요?</h2>
            <p className="muted">그만둔 선원은 빼고, 새로 온 선원은 추가해요. 오늘 안 온 사람은 승선 체크에서 비워 두면 돼요.</p>

            <section className="card" aria-labelledby="current-title">
              <div className="card-head">
                <h2 id="current-title">우리 배 선원</h2>
                <span className="chip chip-blue">
                  등록 {beforeCount}명
                </span>
              </div>
              {ordered.length === 0 ? (
                <p className="empty">등록된 선원이 없어요.</p>
              ) : (
                <ul className="crew-list">
                  {ordered.map((m) => {
                    const on = isToggled(m)
                    // 선장은 명단에서 뺄 수 없음
                    const lockedCaptain = !m.left && m.role === '선장'
                    const tag = on
                      ? !m.left
                        ? ({ label: '제외 예정', tone: 'red' } as const)
                        : ({ label: '추가 예정', tone: 'blue' } as const)
                      : !m.left
                        ? undefined
                        : ({ label: '그만둠', tone: 'gray' } as const)
                    return (
                      <CrewCard
                        key={m.id}
                        member={m}
                        tag={tag}
                        muted={!willBeListed(m)}
                        action={
                          !lockedCaptain && (
                          <button
                            type="button"
                            className={`toggle-btn${on ? ' is-on' : ''}`}
                            aria-pressed={on}
                            aria-label={`${m.name} ${on ? '변경 취소' : !m.left ? '명단에서 빼기' : '명단에 다시 넣기'}`}
                            onClick={() => toggle(m)}
                          >
                            {on ? '취소' : !m.left ? '빼기' : '다시 넣기'}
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
                  <p className="muted">명단에서 빼는 이유를 골라 주세요. 이름 없이 통계로만 쓰여요.</p>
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
                  <h2 id="added-title">새 선원</h2>
                  <span className="chip chip-blue">{added.length}명</span>
                </div>
                <ul className="crew-list">
                  {added.map((m, i) => (
                    <CrewCard
                      key={`${m.name}-${i}`}
                      member={m}
                      tag={{ label: '추가 예정', tone: 'blue' }}
                      onRemove={() => setAdded((prev) => prev.filter((_, j) => j !== i))}
                    />
                  ))}
                </ul>
              </section>
            )}

            <CrewAddForm title="새 선원 추가" onAdd={addCrew} onError={(m) => showToast(m, 'error')} />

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
            <h2 className="section-title">바뀐 내용을 확인해 주세요</h2>
            <section className="card" aria-label="변경 요약">
              <dl className="rows">
                <div>
                  <dt>어선명</dt>
                  <dd>{state.vessel.name}</dd>
                </div>
                <div>
                  <dt>변경 내용</dt>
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
                  <dt>등록 선원</dt>
                  <dd>
                    {beforeCount}명 → <strong className="text-blue">{afterCount}명</strong>
                  </dd>
                </div>
              </dl>
            </section>

            {(reboard.length > 0 || added.length > 0) && (
              <section className="card" aria-labelledby="on-title">
                <h2 id="on-title">명단에 추가</h2>
                <ul className="crew-list">
                  {reboard.map((m) => (
                    <CrewCard key={m.id} member={m} tag={{ label: '다시 등록', tone: 'blue' }} />
                  ))}
                  {added.map((m, i) => (
                    <CrewCard key={`${m.name}-${i}`} member={m} tag={{ label: '신규', tone: 'blue' }} />
                  ))}
                </ul>
              </section>
            )}

            {disembark.length > 0 && (
              <section className="card" aria-labelledby="off-title">
                <h2 id="off-title">명단에서 제외</h2>
                <ul className="crew-list">
                  {disembark.map((m) => (
                    <CrewCard key={m.id} member={m} tag={{ label: reasons[m.id], tone: 'red' }} />
                  ))}
                </ul>
              </section>
            )}

            {added.length > 0 && <ConsentCheck count={added.length} checked={consent} onChange={setConsent} />}
            <div className="stack-sm">
              <Button
                onClick={() =>
                  added.length > 0 && !consent
                    ? showToast('새 선원 개인정보 동의를 확인해 주세요.', 'error')
                    : submitCrewChange(change)
                }
              >
                명단 변경 제출
              </Button>
              <Button variant="secondary" onClick={() => goTo(0)}>
                다시 고치기
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

import { useState } from 'react'
import Button from '../components/Button'
import Header from '../components/Header'
import Stepper from '../components/Stepper'
import CrewCard from '../components/CrewCard'
import CrewAddForm from '../components/CrewAddForm'
import { describeChange, type AppStore } from '../app/store'
import type { CrewInput, CrewMember } from '../app/types'

const STEPS = ['변동 선택', '확인'] as const

/** 플로우 패널에서 2단계로 바로 올 때 쓰는 예시 변동 */
const SAMPLE_ADDED: CrewInput[] = [
  { name: '뜨란 ○○', role: '갑판원', nationality: '베트남', idType: '외국인등록번호', idNumber: '960718-5000000', address: '제주특별자치도 제주시 한림읍 ○○길 8' },
]

/**
 * 승선원 변동 신고 — ① 하선·재승선 표시 + 새 승선원 추가 → ② 확인 → 제출
 * 승선 여부를 뒤집을 사람만 `toggled`에 담음
 */
export default function CrewChangeScreen({ store }: { store: AppStore }) {
  const { state, navigate, showToast, submitCrewChange, setRegStep } = store
  const step = state.regStep
  const prefill = state.demo.prefill

  const [toggled, setToggled] = useState<string[]>(() => {
    if (!prefill) return []
    const last = state.crew.filter((m) => m.aboard).at(-1)
    return last ? [last.id] : []
  })
  const [added, setAdded] = useState<CrewInput[]>(() => (prefill ? SAMPLE_ADDED : []))

  const isToggled = (m: CrewMember) => toggled.includes(m.id)
  const willBeAboard = (m: CrewMember) => m.aboard !== isToggled(m)

  const disembark = state.crew.filter((m) => m.aboard && isToggled(m))
  const reboard = state.crew.filter((m) => !m.aboard && isToggled(m))
  const change = { disembark: disembark.map((m) => m.id), reboard: reboard.map((m) => m.id), added }
  const beforeCount = state.crew.filter((m) => m.aboard).length
  const afterCount = state.crew.filter(willBeAboard).length + added.length
  const changeCount = disembark.length + reboard.length + added.length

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
    setAdded((prev) => [...prev, member])
    showToast(`${member.name} 님을 승선 예정에 추가했어요.`)
  }

  function next() {
    if (changeCount === 0) return showToast('변동 내용을 1건 이상 선택해 주세요.', 'error')
    if (afterCount === 0) return showToast('승선원이 1명 이상 남아 있어야 해요.', 'error')
    goTo(1)
  }

  return (
    <div className="screen">
      <Header title="승선원 변동 신고" onBack={() => (step === 0 ? navigate('home') : goTo(0))} />
      <div className="screen-body stack">
        <Stepper steps={STEPS} current={step} />

        {step === 0 && (
          <>
            <h2 className="section-title">누가 타고 내리나요?</h2>

            <section className="card" aria-labelledby="current-title">
              <div className="card-head">
                <h2 id="current-title">현재 명단</h2>
                <span className="chip chip-blue">승선 {beforeCount}명</span>
              </div>
              {ordered.length === 0 ? (
                <p className="empty">등록된 승선원이 없어요.</p>
              ) : (
                <ul className="crew-list">
                  {ordered.map((m) => {
                    const on = isToggled(m)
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
                          <button
                            type="button"
                            className={`toggle-btn${on ? ' is-on' : ''}`}
                            aria-pressed={on}
                            aria-label={`${m.name} ${on ? '변동 취소' : m.aboard ? '하선' : '다시 승선'}`}
                            onClick={() => toggle(m)}
                          >
                            {on ? '취소' : m.aboard ? '하선' : '승선'}
                          </button>
                        }
                      />
                    )
                  })}
                </ul>
              )}
            </section>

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
                    <CrewCard key={m.id} member={m} tag={{ label: '하선', tone: 'red' }} />
                  ))}
                </ul>
              </section>
            )}

            <div className="stack-sm">
              <Button onClick={() => submitCrewChange(change)}>변동 신고 제출</Button>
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

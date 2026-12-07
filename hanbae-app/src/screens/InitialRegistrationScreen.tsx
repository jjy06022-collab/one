import { useState, type FormEvent } from 'react'
// 단계(step)는 store에서 관리 — 사용자 플로우 패널이 현재 단계를 알 수 있도록
import Button from '../components/Button'
import Field, { SelectField } from '../components/Field'
import Header from '../components/Header'
import Stepper from '../components/Stepper'
import { CREW_ROLES, NATIONALITIES, PORTS } from '../app/constants'
import type { AppStore } from '../app/store'
import type { CrewInput } from '../app/types'

const STEPS = ['어선 정보', '승선원 등록', '확인'] as const

interface VesselForm {
  number: string
  name: string
  tonnage: string
  port: string
}
type VesselErrors = Partial<Record<keyof VesselForm, string>>

const EMPTY_CREW: CrewInput = { name: '', role: '', nationality: '' }
type CrewErrors = Partial<Record<keyof CrewInput, string>>

function validateVessel(v: VesselForm): VesselErrors {
  const e: VesselErrors = {}
  if (!v.number.trim()) e.number = '어선번호를 입력해 주세요.'
  if (!v.name.trim()) e.name = '어선명을 입력해 주세요.'
  const t = Number(v.tonnage)
  if (!v.tonnage.trim() || !Number.isFinite(t) || t <= 0) e.tonnage = '총톤수를 숫자로 입력해 주세요.'
  if (!v.port) e.port = '주 출입항을 선택해 주세요.'
  return e
}

function validateCrew(c: CrewInput): CrewErrors {
  const e: CrewErrors = {}
  if (!c.name.trim()) e.name = '이름을 입력해 주세요.'
  if (!c.role) e.role = '직책을 선택해 주세요.'
  if (!c.nationality) e.nationality = '국적을 선택해 주세요.'
  return e
}

export default function InitialRegistrationScreen({ store }: { store: AppStore }) {
  const { state, navigate, showToast, submitInitialRegistration, setRegStep } = store
  const step = state.regStep
  // 플로우 패널에서 2·3단계로 바로 온 경우 예시 데이터로 채움
  const prefill = state.demo.prefill

  // 1단계: 어선 정보 (현재 등록된 어선 정보로 미리 채움, 톤수는 새로 입력)
  const [vessel, setVessel] = useState<VesselForm>({
    number: state.vessel.number,
    name: state.vessel.name,
    tonnage: prefill ? '9.77' : '',
    port: state.vessel.port,
  })
  const [vesselErrors, setVesselErrors] = useState<VesselErrors>({})

  // 2단계: 승선원
  const [crew, setCrew] = useState<CrewInput[]>(() =>
    prefill ? state.crew.map(({ name, role, nationality }) => ({ name, role, nationality })) : [],
  )
  const [draft, setDraft] = useState<CrewInput>(EMPTY_CREW)
  const [crewErrors, setCrewErrors] = useState<CrewErrors>({})

  function goTo(next: number) {
    setRegStep(next)
    document.querySelector('.viewport')?.scrollTo(0, 0)
  }

  function handleBack() {
    if (step === 0) navigate('home')
    else goTo(step - 1)
  }

  function setVesselField<K extends keyof VesselForm>(key: K, value: string) {
    setVessel((prev) => ({ ...prev, [key]: value }))
    if (vesselErrors[key]) setVesselErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function setDraftField<K extends keyof CrewInput>(key: K, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }))
    if (crewErrors[key]) setCrewErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function submitVessel(e: FormEvent) {
    e.preventDefault()
    const errors = validateVessel(vessel)
    setVesselErrors(errors)
    const first = Object.values(errors)[0]
    if (first) return showToast(first, 'error')
    goTo(1)
  }

  function addCrew(e: FormEvent) {
    e.preventDefault()
    const errors = validateCrew(draft)
    setCrewErrors(errors)
    const first = Object.values(errors)[0]
    if (first) return showToast(first, 'error')
    const added = { ...draft, name: draft.name.trim() }
    setCrew((prev) => [...prev, added])
    setDraft(EMPTY_CREW)
    showToast(`${added.name} 님을 추가했어요.`)
  }

  function removeCrew(index: number) {
    const removed = crew[index]
    setCrew((prev) => prev.filter((_, i) => i !== index))
    showToast(`${removed.name} 님을 목록에서 뺐어요.`)
  }

  function confirmCrew() {
    if (crew.length === 0) return showToast('승선원을 1명 이상 추가해 주세요.', 'error')
    goTo(2)
  }

  function submit() {
    submitInitialRegistration(
      {
        ...state.vessel,
        number: vessel.number.trim(),
        name: vessel.name.trim(),
        tonnage: `${Number(vessel.tonnage)}t`,
        port: vessel.port,
      },
      crew,
    )
  }

  return (
    <div className="screen">
      <Header title="최초 승선원 등록" onBack={handleBack} />
      <div className="screen-body stack">
        <Stepper steps={STEPS} current={step} />

        {step === 0 && (
          <form className="form" onSubmit={submitVessel} noValidate>
            <h2 className="section-title">어선 정보를 입력해 주세요</h2>
            <Field
              label="어선번호"
              placeholder="예: JJB-2024-001"
              value={vessel.number}
              error={vesselErrors.number}
              onChange={(e) => setVesselField('number', e.target.value)}
            />
            <Field
              label="어선명"
              placeholder="예: 제주 ○○호"
              value={vessel.name}
              error={vesselErrors.name}
              onChange={(e) => setVesselField('name', e.target.value)}
            />
            <Field
              label="총톤수 (t)"
              inputMode="decimal"
              placeholder="예: 9.77"
              value={vessel.tonnage}
              error={vesselErrors.tonnage}
              onChange={(e) => setVesselField('tonnage', e.target.value.replace(/[^\d.]/g, ''))}
            />
            <SelectField
              label="주 출입항"
              options={PORTS}
              placeholder="항구 선택"
              value={vessel.port}
              error={vesselErrors.port}
              onChange={(e) => setVesselField('port', e.target.value)}
            />
            <Button type="submit">다음</Button>
          </form>
        )}

        {step === 1 && (
          <>
            <section className="card" aria-labelledby="added-title">
              <h2 id="added-title">추가된 승선원 {crew.length}명</h2>
              {crew.length === 0 ? (
                <p className="muted">아직 추가된 승선원이 없어요.</p>
              ) : (
                <ul className="crew-list">
                  {crew.map((m, i) => (
                    <li key={`${m.name}-${i}`} className="crew-row">
                      <div>
                        <strong>{m.name}</strong>
                        <span className="muted">
                          {m.role} · {m.nationality}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`${m.name} 삭제`}
                        onClick={() => removeCrew(i)}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <form className="form card" onSubmit={addCrew} noValidate>
              <h2>승선원 추가</h2>
              <Field
                label="이름"
                placeholder="이름"
                value={draft.name}
                error={crewErrors.name}
                onChange={(e) => setDraftField('name', e.target.value)}
              />
              <SelectField
                label="직책"
                options={CREW_ROLES}
                placeholder="직책 선택"
                value={draft.role}
                error={crewErrors.role}
                onChange={(e) => setDraftField('role', e.target.value)}
              />
              <SelectField
                label="국적"
                options={NATIONALITIES}
                placeholder="국적 선택"
                value={draft.nationality}
                error={crewErrors.nationality}
                onChange={(e) => setDraftField('nationality', e.target.value)}
              />
              <Button type="submit" variant="secondary">
                승선원 추가
              </Button>
            </form>

            <Button onClick={confirmCrew}>다음</Button>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="section-title">신고 내용을 확인해 주세요</h2>
            <section className="card" aria-label="신고 내용">
              <dl className="rows">
                <div>
                  <dt>어선명</dt>
                  <dd>{vessel.name}</dd>
                </div>
                <div>
                  <dt>어선번호</dt>
                  <dd>{vessel.number}</dd>
                </div>
                <div>
                  <dt>승선원 수</dt>
                  <dd>{crew.length}명</dd>
                </div>
              </dl>
            </section>
            <section className="card" aria-labelledby="names-title">
              <h2 id="names-title">승선원 명단</h2>
              <ul className="crew-list">
                {crew.map((m, i) => (
                  <li key={`${m.name}-${i}`} className="crew-row">
                    <div>
                      <strong>{m.name}</strong>
                      <span className="muted">
                        {m.role} · {m.nationality}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            <div className="stack-sm">
              <Button onClick={submit}>최초 승선원 등록 제출</Button>
              <Button variant="secondary" onClick={() => goTo(1)}>
                승선원 수정하기
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

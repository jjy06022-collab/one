import { useState, type FormEvent } from 'react'
// 단계(step)는 store에서 관리 — 사용자 플로우 패널이 현재 단계를 알 수 있도록
import Button from '../components/Button'
import Field, { SelectField } from '../components/Field'
import Header from '../components/Header'
import Stepper from '../components/Stepper'
import CrewCard from '../components/CrewCard'
import CrewAddForm from '../components/CrewAddForm'
import Icon from '../components/Icon'
import { FISHERY_TYPES, SAMPLE_CAPTAIN } from '../app/constants'
import { PORT_OPTION_GROUPS } from '../app/ports'
import { digitsOnly, formatBirth, formatPhone, isValidBirth } from '../app/utils'
import type { AppStore } from '../app/store'
import type { CrewInput } from '../app/types'

/**
 * 최초 승선원 등록 — 어선출입항신고(확인)서의 기재사항 중 처음 한 번 등록하는 부분
 * (시행규칙 제3조: 신고인 인적사항 · 어선의 제원 · 평균조업일수 · 승선원 명부)
 * 출항·입항 일시처럼 항해마다 바뀌는 항목은 위치발신장치 자동 신고 대상이라 받지 않음.
 */
const STEPS = ['신고인', '어선 제원', '승선원 명부', '확인'] as const

interface ReporterForm {
  name: string
  birthDate: string
  phone: string
  address: string
}
interface VesselForm {
  number: string
  name: string
  tonnage: string
  fishery: string
  port: string
  avgFishingDays: string
}
type Errors<T> = Partial<Record<keyof T, string>>

function validateReporter(r: ReporterForm): Errors<ReporterForm> {
  const e: Errors<ReporterForm> = {}
  if (!r.name.trim()) e.name = '이름을 입력해 주세요.'
  if (!isValidBirth(r.birthDate)) e.birthDate = '생년월일 8자리를 입력해 주세요. 예: 19680412'
  if (digitsOnly(r.phone).length < 9) e.phone = '휴대폰 번호를 입력해 주세요.'
  if (!r.address.trim()) e.address = '주소를 입력해 주세요.'
  return e
}

function validateVessel(v: VesselForm): Errors<VesselForm> {
  const e: Errors<VesselForm> = {}
  if (!v.number.trim()) e.number = '어선번호를 입력해 주세요.'
  if (!v.name.trim()) e.name = '어선명을 입력해 주세요.'
  const t = Number(v.tonnage)
  if (!v.tonnage.trim() || !Number.isFinite(t) || t <= 0) e.tonnage = '총톤수를 숫자로 입력해 주세요.'
  if (!v.fishery) e.fishery = '조업 업종을 선택해 주세요.'
  if (!v.port) e.port = '주 출입항을 선택해 주세요.'
  const d = Number(v.avgFishingDays)
  if (!Number.isInteger(d) || d < 1 || d > 365) e.avgFishingDays = '평균조업일수를 일 단위 숫자로 입력해 주세요.'
  return e
}

const firstError = (e: object) => Object.values(e).find(Boolean) as string | undefined

export default function InitialRegistrationScreen({ store }: { store: AppStore }) {
  const { state, navigate, showToast, submitInitialRegistration, setRegStep } = store
  const step = state.regStep
  // 플로우 패널에서 중간 단계로 바로 온 경우 예시 데이터로 채움
  const prefill = state.demo.prefill
  const captain = state.captain

  // ① 신고인 — 로그인한 선장 정보로 미리 채움
  const [reporter, setReporter] = useState<ReporterForm>(() => {
    if (prefill) return { ...SAMPLE_CAPTAIN }
    return {
      name: captain?.name ?? '',
      birthDate: captain?.birthDate ?? '',
      phone: captain?.phone ?? '',
      address: captain?.address ?? '',
    }
  })
  const [reporterErrors, setReporterErrors] = useState<Errors<ReporterForm>>({})

  // ② 어선 제원 — 등록된 어선 정보로 미리 채움
  const [vessel, setVessel] = useState<VesselForm>(() => ({
    number: state.vessel.number,
    name: state.vessel.name,
    tonnage: prefill ? '9.77' : '',
    fishery: prefill ? (state.vessel.fishery ?? '') : '',
    port: state.vessel.port,
    avgFishingDays: prefill ? String(state.vessel.avgFishingDays ?? 1) : '',
  }))
  const [vesselErrors, setVesselErrors] = useState<Errors<VesselForm>>({})

  // ③ 승선원 명부
  const [crew, setCrew] = useState<CrewInput[]>(() =>
    prefill && step > 1
      ? state.crew.map(({ name, role, nationality, birthDate, phone }) => ({ name, role, nationality, birthDate, phone }))
      : [],
  )

  function goTo(next: number) {
    setRegStep(next)
    document.querySelector('.viewport')?.scrollTo(0, 0)
  }

  function setReporterField<K extends keyof ReporterForm>(key: K, value: string) {
    setReporter((prev) => ({ ...prev, [key]: value }))
    if (reporterErrors[key]) setReporterErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function setVesselField<K extends keyof VesselForm>(key: K, value: string) {
    setVessel((prev) => ({ ...prev, [key]: value }))
    if (vesselErrors[key]) setVesselErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function submitReporter(e: FormEvent) {
    e.preventDefault()
    const errors = validateReporter(reporter)
    setReporterErrors(errors)
    const first = firstError(errors)
    if (first) return showToast(first, 'error')
    goTo(1)
  }

  function submitVessel(e: FormEvent) {
    e.preventDefault()
    const errors = validateVessel(vessel)
    setVesselErrors(errors)
    const first = firstError(errors)
    if (first) return showToast(first, 'error')
    goTo(2)
  }

  function addCrew(member: CrewInput) {
    setCrew((prev) => [...prev, member])
    showToast(`${member.name} 님을 추가했어요.`)
  }

  function removeCrew(index: number) {
    const removed = crew[index]
    setCrew((prev) => prev.filter((_, i) => i !== index))
    showToast(`${removed.name} 님을 명부에서 뺐어요.`)
  }

  function confirmCrew() {
    if (crew.length === 0) return showToast('승선원을 1명 이상 추가해 주세요.', 'error')
    goTo(3)
  }

  function submit() {
    submitInitialRegistration(
      {
        ...state.vessel,
        number: vessel.number.trim(),
        name: vessel.name.trim(),
        tonnage: `${Number(vessel.tonnage)}t`,
        fishery: vessel.fishery,
        port: vessel.port,
        avgFishingDays: Number(vessel.avgFishingDays),
      },
      crew,
      { name: reporter.name.trim(), birthDate: reporter.birthDate, phone: reporter.phone, address: reporter.address.trim() },
    )
  }

  /** 확인 단계 카드 머리 — 제목 + 해당 단계로 돌아가는 수정 버튼 */
  const editHead = (id: string, title: string, target: number) => (
    <div className="card-head">
      <h2 id={id}>{title}</h2>
      <button type="button" className="link-btn" onClick={() => goTo(target)} aria-label={`${title} 수정`}>
        수정
        <Icon name="chevron" size={16} />
      </button>
    </div>
  )

  return (
    <div className="screen">
      <Header title="최초 승선원 등록" onBack={() => (step === 0 ? navigate('home') : goTo(step - 1))} />
      <div className="screen-body stack">
        <Stepper steps={STEPS} current={step} />

        {step === 0 && (
          <form className="form" onSubmit={submitReporter} noValidate>
            <div>
              <h2 className="section-title">신고하는 분의 정보를 확인해 주세요</h2>
              <p className="muted">어선출입항신고서의 신고인 항목이에요. 보통 선장님이 신고인이에요.</p>
            </div>
            <Field
              label="이름"
              autoComplete="name"
              placeholder="이름"
              value={reporter.name}
              error={reporterErrors.name}
              onChange={(e) => setReporterField('name', e.target.value)}
            />
            <Field
              label="생년월일"
              inputMode="numeric"
              placeholder="예: 19680412"
              value={reporter.birthDate}
              error={reporterErrors.birthDate}
              onChange={(e) => setReporterField('birthDate', formatBirth(e.target.value))}
            />
            <Field
              label="휴대폰 번호"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="010-0000-0000"
              value={reporter.phone}
              error={reporterErrors.phone}
              onChange={(e) => setReporterField('phone', formatPhone(e.target.value))}
            />
            <Field
              label="주소"
              autoComplete="street-address"
              placeholder="예: 제주특별자치도 제주시 ○○로 12"
              value={reporter.address}
              error={reporterErrors.address}
              onChange={(e) => setReporterField('address', e.target.value)}
            />
            <Button type="submit">다음</Button>
          </form>
        )}

        {step === 1 && (
          <form className="form" onSubmit={submitVessel} noValidate>
            <div>
              <h2 className="section-title">어선 제원을 입력해 주세요</h2>
              <p className="muted">어선검사증서나 어선원부에 적힌 대로 입력해 주세요.</p>
            </div>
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
              label="조업 업종"
              options={FISHERY_TYPES}
              placeholder="업종 선택"
              value={vessel.fishery}
              error={vesselErrors.fishery}
              onChange={(e) => setVesselField('fishery', e.target.value)}
            />
            <SelectField
              label="주 출입항"
              groups={PORT_OPTION_GROUPS}
              placeholder="항구 선택"
              value={vessel.port}
              error={vesselErrors.port}
              onChange={(e) => setVesselField('port', e.target.value)}
            />
            <Field
              label="평균조업일수 (일)"
              inputMode="numeric"
              placeholder="한 번 출항해 조업하는 평균 일수 · 예: 1"
              value={vessel.avgFishingDays}
              error={vesselErrors.avgFishingDays}
              onChange={(e) => setVesselField('avgFishingDays', digitsOnly(e.target.value).slice(0, 3))}
            />
            <Button type="submit">다음</Button>
          </form>
        )}

        {step === 2 && (
          <>
            <div>
              <h2 className="section-title">함께 타는 승선원을 추가해 주세요</h2>
              <p className="muted">선장님도 명부에 포함해 주세요.</p>
            </div>
            <section className="card" aria-labelledby="added-title">
              <div className="card-head">
                <h2 id="added-title">승선원 명부</h2>
                <span className="chip chip-blue">{crew.length}명</span>
              </div>
              {crew.length === 0 ? (
                <p className="empty">아직 추가된 승선원이 없어요.</p>
              ) : (
                <ul className="crew-list">
                  {crew.map((m, i) => (
                    <CrewCard key={`${m.name}-${i}`} member={m} onRemove={() => removeCrew(i)} />
                  ))}
                </ul>
              )}
            </section>

            <CrewAddForm title="승선원 추가" onAdd={addCrew} onError={(m) => showToast(m, 'error')} />

            <Button onClick={confirmCrew}>다음</Button>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h2 className="section-title">신고 내용을 확인해 주세요</h2>
              <p className="muted">어선출입항신고(확인)서에 들어가는 내용이에요.</p>
            </div>

            <section className="card" aria-labelledby="confirm-reporter">
              {editHead('confirm-reporter', '신고인', 0)}
              <dl className="rows">
                <div>
                  <dt>이름</dt>
                  <dd>{reporter.name}</dd>
                </div>
                <div>
                  <dt>생년월일</dt>
                  <dd>{reporter.birthDate}</dd>
                </div>
                <div>
                  <dt>휴대폰 번호</dt>
                  <dd>{reporter.phone}</dd>
                </div>
                <div>
                  <dt>주소</dt>
                  <dd>{reporter.address}</dd>
                </div>
              </dl>
            </section>

            <section className="card" aria-labelledby="confirm-vessel">
              {editHead('confirm-vessel', '어선 제원', 1)}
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
                  <dt>총톤수</dt>
                  <dd>{Number(vessel.tonnage)}t</dd>
                </div>
                <div>
                  <dt>조업 업종</dt>
                  <dd>{vessel.fishery}</dd>
                </div>
                <div>
                  <dt>주 출입항</dt>
                  <dd>{vessel.port}</dd>
                </div>
                <div>
                  <dt>평균조업일수</dt>
                  <dd>{vessel.avgFishingDays}일</dd>
                </div>
              </dl>
            </section>

            <section className="card" aria-labelledby="confirm-crew">
              {editHead('confirm-crew', `승선원 명부 ${crew.length}명`, 2)}
              <ul className="crew-list">
                {crew.map((m, i) => (
                  <CrewCard key={`${m.name}-${i}`} member={m} />
                ))}
              </ul>
            </section>

            <Button onClick={submit}>최초 승선원 등록 제출</Button>
          </>
        )}
      </div>
    </div>
  )
}

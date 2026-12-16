import { useState, type FormEvent } from 'react'
// 단계(step)는 store에서 관리 — 사용자 플로우 패널이 현재 단계를 알 수 있도록
import Button from '../components/Button'
import ConsentCheck from '../components/ConsentCheck'
import Field, { SelectField } from '../components/Field'
import Header from '../components/Header'
import Stepper from '../components/Stepper'
import CrewCard from '../components/CrewCard'
import CrewAddForm from '../components/CrewAddForm'
import Icon from '../components/Icon'
import { FISHERY_TYPES, INITIAL_CREW, SAMPLE_CAPTAIN } from '../app/constants'
import { PORT_OPTION_GROUPS } from '../app/ports'
import { checkCrewList, digitsOnly, formatIdNumber, sameId, formatPhone, isValidPersonId, maskIdNumber, maskPhone } from '../app/utils'
import { registeredCrew, type AppStore } from '../app/store'
import type { CrewInput } from '../app/types'

/**
 * 선원 명단 등록 — [별지 제1호서식] 어선출입항신고(확인)서 중 처음 한 번 등록하는 칸
 * 앞쪽: 어선 소유자 · 선장 · 어선의 제원 · 평균조업일수 / 뒤쪽: 승선원 명부
 * 출항·입항 일시, 조업 해역처럼 항해마다 바뀌는 칸은 출입항 신고 때 적는 내용이라 받지 않음.
 */
const STEPS = ['선장·소유자', '어선 제원', '선원 명단', '확인'] as const

interface PersonForm {
  name: string
  idNumber: string
  address: string
  phone: string
}
interface VesselForm {
  name: string
  number: string
  tonnage: string
  fishery: string
  port: string
  radio: string
  avgFishingDays: string
}
type Errors<T> = Partial<Record<keyof T, string>>

const EMPTY_PERSON: PersonForm = { name: '', idNumber: '', address: '', phone: '' }

/** 선장은 사람이라 주민등록번호 형식까지, 소유자는 법인일 수 있어 13자리만 확인 */
function validatePerson(p: PersonForm, isOwner: boolean): Errors<PersonForm> {
  const e: Errors<PersonForm> = {}
  const who = isOwner ? '소유자 ' : ''
  if (!p.name.trim()) e.name = `${who}성명을 입력해 주세요.`
  const idOk = isOwner ? digitsOnly(p.idNumber).length === 13 : isValidPersonId(p.idNumber)
  if (!idOk) e.idNumber = isOwner ? '소유자 주민(법인)등록번호 13자리를 입력해 주세요.' : '주민등록번호 13자리를 확인해 주세요.'
  if (!p.address.trim()) e.address = `${who}주소를 입력해 주세요.`
  if (digitsOnly(p.phone).length < 9) e.phone = `${who}연락처를 입력해 주세요.`
  return e
}

function validateVessel(v: VesselForm): Errors<VesselForm> {
  const e: Errors<VesselForm> = {}
  if (!v.name.trim()) e.name = '선명을 입력해 주세요.'
  if (!v.number.trim()) e.number = '어선번호를 입력해 주세요.'
  const t = Number(v.tonnage)
  if (!v.tonnage.trim() || !Number.isFinite(t) || t <= 0) e.tonnage = '총톤수를 숫자로 입력해 주세요.'
  if (!v.fishery) e.fishery = '허가업종(면허업종)을 선택해 주세요.'
  if (!v.port) e.port = '선적항을 선택해 주세요.'
  if (!v.radio.trim()) e.radio = '무선설비를 입력해 주세요.'
  const d = Number(v.avgFishingDays)
  if (!Number.isInteger(d) || d < 1 || d > 365) e.avgFishingDays = '평균조업일수를 일 단위 숫자로 입력해 주세요.'
  return e
}

const firstError = (...list: object[]) =>
  list.flatMap((e) => Object.values(e)).find(Boolean) as string | undefined

export default function InitialRegistrationScreen({ store }: { store: AppStore }) {
  const { state, navigate, showToast, submitInitialRegistration, setRegStep } = store
  const step = state.regStep
  // 플로우 패널에서 중간 단계로 바로 온 경우 예시 데이터로 채움
  const prefill = state.demo.prefill
  const captain = state.captain

  // ① 선장 — 로그인한 선장 정보로 미리 채움
  const [master, setMaster] = useState<PersonForm>(() => {
    if (prefill) return { ...SAMPLE_CAPTAIN }
    return {
      name: captain?.name ?? '',
      idNumber: captain?.idNumber ?? '',
      address: captain?.address ?? '',
      phone: captain?.phone ?? '',
    }
  })
  const [masterErrors, setMasterErrors] = useState<Errors<PersonForm>>({})

  // ① 어선 소유자 — 선장과 같으면 따로 받지 않음
  const [ownerSame, setOwnerSame] = useState(() => !state.vessel.owner)
  const [owner, setOwner] = useState<PersonForm>(() => state.vessel.owner ?? EMPTY_PERSON)
  const [ownerErrors, setOwnerErrors] = useState<Errors<PersonForm>>({})

  // ② 어선 제원 — 등록된 어선 정보로 미리 채움
  const [vessel, setVessel] = useState<VesselForm>(() => ({
    name: state.vessel.name,
    number: state.vessel.number,
    tonnage: prefill ? '9.77' : '',
    fishery: prefill ? (state.vessel.fishery ?? '') : '',
    port: state.vessel.port,
    radio: prefill ? (state.vessel.radio ?? '') : '',
    avgFishingDays: prefill ? String(state.vessel.avgFishingDays ?? 1) : '',
  }))
  const [vesselErrors, setVesselErrors] = useState<Errors<VesselForm>>({})

  // ③ 승선원 명부
  const [crew, setCrew] = useState<CrewInput[]>(() =>
    prefill && step > 1 ? (state.crew.length ? registeredCrew(state.crew) : INITIAL_CREW).map(({ id: _id, aboard: _aboard, left: _left, daily: _daily, ...rest }) => rest) : [],
  )

  function goTo(next: number) {
    setRegStep(next)
    document.querySelector('.viewport')?.scrollTo(0, 0)
  }

  function setMasterField(key: keyof PersonForm, value: string) {
    setMaster((prev) => ({ ...prev, [key]: value }))
    if (masterErrors[key]) setMasterErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function setOwnerField(key: keyof PersonForm, value: string) {
    setOwner((prev) => ({ ...prev, [key]: value }))
    if (ownerErrors[key]) setOwnerErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function setVesselField(key: keyof VesselForm, value: string) {
    setVessel((prev) => ({ ...prev, [key]: value }))
    if (vesselErrors[key]) setVesselErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function submitPeople(e: FormEvent) {
    e.preventDefault()
    const mErr = validatePerson(master, false)
    const oErr = ownerSame ? {} : validatePerson(owner, true)
    setMasterErrors(mErr)
    setOwnerErrors(oErr)
    const first = firstError(mErr, oErr)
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
    if (crew.some((m) => sameId(m.idNumber, member.idNumber))) {
      showToast('이미 명단에 있는 선원이에요.', 'error')
      return false
    }
    setCrew((prev) => [...prev, member])
    showToast(`${member.name} 님을 추가했어요.`)
  }

  function removeCrew(index: number) {
    const removed = crew[index]
    setCrew((prev) => prev.filter((_, i) => i !== index))
    showToast(`${removed.name} 님을 명단에서 뺐어요.`)
  }

  function confirmCrew() {
    if (crew.length === 0) return showToast('선원을 1명 이상 추가해 주세요.', 'error')
    const problem = checkCrewList(crew)
    if (problem) return showToast(problem, 'error')
    goTo(3)
  }

  const trimPerson = (p: PersonForm): PersonForm => ({ ...p, name: p.name.trim(), address: p.address.trim() })

  const [consent, setConsent] = useState(false)

  function submit() {
    if (!consent) return showToast('선원 개인정보 동의를 확인해 주세요.', 'error')
    submitInitialRegistration(
      {
        ...state.vessel,
        name: vessel.name.trim(),
        number: vessel.number.trim(),
        tonnage: `${Number(vessel.tonnage)}t`,
        fishery: vessel.fishery,
        port: vessel.port,
        radio: vessel.radio.trim(),
        avgFishingDays: Number(vessel.avgFishingDays),
        owner: ownerSame ? null : trimPerson(owner),
      },
      crew,
      trimPerson(master),
    )
  }

  /** 선장·소유자 입력 칸 4개 (서식 순서: 성명, 주민등록번호, 주소, 연락처) */
  const personFields = (
    p: PersonForm,
    errors: Errors<PersonForm>,
    set: (key: keyof PersonForm, value: string) => void,
    isOwner: boolean,
  ) => (
    <>
      <Field
        label={isOwner ? '성명 (법인의 명칭)' : '성명'}
        autoComplete={isOwner ? 'off' : 'name'}
        placeholder={isOwner ? '법인이면 법인 명칭' : '이름'}
        value={p.name}
        error={errors.name}
        onChange={(e) => set('name', e.target.value)}
      />
      <Field
        label={isOwner ? '주민등록번호 (법인등록번호)' : '주민등록번호'}
        inputMode="numeric"
        autoComplete="off"
        placeholder="13자리 숫자"
        value={p.idNumber}
        error={errors.idNumber}
        onChange={(e) => set('idNumber', formatIdNumber(e.target.value))}
      />
      <Field
        label="주소"
        autoComplete={isOwner ? 'off' : 'street-address'}
        placeholder="예: 제주특별자치도 제주시 ○○로 12"
        value={p.address}
        error={errors.address}
        onChange={(e) => set('address', e.target.value)}
      />
      <Field
        label="연락처"
        type="tel"
        inputMode="numeric"
        autoComplete={isOwner ? 'off' : 'tel'}
        placeholder="010-0000-0000"
        value={p.phone}
        error={errors.phone}
        onChange={(e) => set('phone', formatPhone(e.target.value))}
      />
    </>
  )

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

  /** 확인 단계 — 등록번호·연락처는 가려서 표시 */
  const personRows = (p: PersonForm) => (
    <dl className="rows">
      <div>
        <dt>성명</dt>
        <dd>{p.name}</dd>
      </div>
      <div>
        <dt>등록번호</dt>
        <dd>{maskIdNumber(p.idNumber)}</dd>
      </div>
      <div>
        <dt>주소</dt>
        <dd>{p.address}</dd>
      </div>
      <div>
        <dt>연락처</dt>
        <dd>{maskPhone(p.phone)}</dd>
      </div>
    </dl>
  )

  // 출항 중에 다시 등록하면 해경이 보는 승선 명부가 바뀌므로 막음
  if (state.voyage.status === 'sea') {
    return (
      <div className="screen">
        <Header title="선원 명단 등록" onBack={() => navigate('home')} />
        <div className="screen-body stack">
          <p className="empty">출항 중에는 선원 명단을 새로 등록할 수 없어요. 입항한 뒤에 해 주세요.</p>
          <Button onClick={() => navigate('home')}>홈으로 이동</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen">
      <Header title="선원 명단 등록" onBack={() => (step === 0 ? navigate('home') : goTo(step - 1))} />
      <div className="screen-body stack">
        <Stepper steps={STEPS} current={step} />

        {step === 0 && (
          <form className="form" onSubmit={submitPeople} noValidate>
            <div>
              <h2 className="section-title">선장님 정보를 확인해 주세요</h2>
              <p className="muted">어선출입항신고(확인)서 앞쪽의 선장 칸이에요.</p>
            </div>
            {personFields(master, masterErrors, setMasterField, false)}

            <h2 className="section-title">어선 소유자</h2>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={ownerSame}
                onChange={(e) => {
                  setOwnerSame(e.target.checked)
                  setOwnerErrors({})
                }}
              />
              <span>선장님이 어선 소유자예요</span>
            </label>
            {!ownerSame && personFields(owner, ownerErrors, setOwnerField, true)}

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
              label="선명"
              placeholder="예: 제주 ○○호"
              value={vessel.name}
              error={vesselErrors.name}
              onChange={(e) => setVesselField('name', e.target.value)}
            />
            <Field
              label="어선번호"
              placeholder="예: JJB-2024-001"
              value={vessel.number}
              error={vesselErrors.number}
              onChange={(e) => setVesselField('number', e.target.value)}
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
              label="허가업종 (면허업종)"
              options={FISHERY_TYPES}
              placeholder="업종 선택"
              value={vessel.fishery}
              error={vesselErrors.fishery}
              onChange={(e) => setVesselField('fishery', e.target.value)}
            />
            <SelectField
              label="선적항"
              groups={PORT_OPTION_GROUPS}
              placeholder="항구 선택"
              value={vessel.port}
              error={vesselErrors.port}
              onChange={(e) => setVesselField('port', e.target.value)}
            />
            <Field
              label="무선설비"
              placeholder="예: VHF-DSC, V-Pass"
              value={vessel.radio}
              error={vesselErrors.radio}
              onChange={(e) => setVesselField('radio', e.target.value)}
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
              <h2 className="section-title">우리 배 선원을 모두 등록해 주세요</h2>
              <p className="muted">계속 일하는 선원을 처음 한 번만 넣어요. 나갈 때는 온 사람만 체크해요. 선장님도 포함해 주세요.</p>
            </div>
            <section className="card" aria-labelledby="added-title">
              <div className="card-head">
                <h2 id="added-title">선원 명단</h2>
                <span className="chip chip-blue">{crew.length}명</span>
              </div>
              {crew.length === 0 ? (
                <p className="empty">아직 추가된 선원이 없어요.</p>
              ) : (
                <ul className="crew-list">
                  {crew.map((m, i) => (
                    <CrewCard key={`${m.name}-${i}`} member={m} onRemove={() => removeCrew(i)} />
                  ))}
                </ul>
              )}
            </section>

            <CrewAddForm title="선원 추가" onAdd={addCrew} onError={(m) => showToast(m, 'error')} />

            <Button onClick={confirmCrew}>다음</Button>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h2 className="section-title">신고 내용을 확인해 주세요</h2>
              <p className="muted">어선출입항신고(확인)서와 승선원 명부에 들어가는 내용이에요.</p>
            </div>

            <section className="card" aria-labelledby="confirm-master">
              {editHead('confirm-master', '선장', 0)}
              {personRows(master)}
            </section>

            <section className="card" aria-labelledby="confirm-owner">
              {editHead('confirm-owner', '어선 소유자', 0)}
              {ownerSame ? <p className="muted">선장과 같아요.</p> : personRows(owner)}
            </section>

            <section className="card" aria-labelledby="confirm-vessel">
              {editHead('confirm-vessel', '어선 제원', 1)}
              <dl className="rows">
                <div>
                  <dt>선명</dt>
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
                  <dt>허가업종</dt>
                  <dd>{vessel.fishery}</dd>
                </div>
                <div>
                  <dt>선적항</dt>
                  <dd>{vessel.port}</dd>
                </div>
                <div>
                  <dt>무선설비</dt>
                  <dd>{vessel.radio}</dd>
                </div>
                <div>
                  <dt>평균조업일수</dt>
                  <dd>{vessel.avgFishingDays}일</dd>
                </div>
              </dl>
            </section>

            <section className="card" aria-labelledby="confirm-crew">
              {editHead('confirm-crew', `선원 명단 ${crew.length}명`, 2)}
              <ul className="crew-list">
                {crew.map((m, i) => (
                  <CrewCard key={`${m.name}-${i}`} member={m} />
                ))}
              </ul>
            </section>

            <ConsentCheck count={crew.length} checked={consent} onChange={setConsent} />
            <Button onClick={submit}>선원 명단 등록 제출</Button>
          </>
        )}
      </div>
    </div>
  )
}

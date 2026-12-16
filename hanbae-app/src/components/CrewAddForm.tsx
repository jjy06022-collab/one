import { useState, type FormEvent } from 'react'
import Button from './Button'
import Field, { SelectField } from './Field'
import Icon from './Icon'
import { CREW_ROLES, NATIONALITIES } from '../app/constants'
import {
  digitsOnly,
  formatIdNumber,
  formatPassport,
  formatPhone,
  isValidPassport,
  isValidPersonId,
} from '../app/utils'
import type { CrewInput, IdType } from '../app/types'

interface Draft {
  name: string
  role: string
  nationality: string
  /** 외국인만 고름 — 한국인은 주민등록번호 */
  foreignIdType: IdType
  idNumber: string
  address: string
  phone: string
  licenseNo: string
}
const EMPTY: Draft = {
  name: '',
  role: '',
  nationality: '',
  foreignIdType: '외국인등록번호',
  idNumber: '',
  address: '',
  phone: '',
  licenseNo: '',
}
type Errors = Partial<Record<keyof Draft, string>>

/** 외국인 선원의 번호 종류 — 외국인등록증을 받기 전(입국 후 90일 안)이면 여권번호 */
const FOREIGN_ID_TYPES: readonly IdType[] = ['외국인등록번호', '여권번호']

const isForeign = (nationality: string) => Boolean(nationality) && nationality !== '한국'
const idTypeOf = (c: Pick<Draft, 'nationality' | 'foreignIdType'>): IdType =>
  isForeign(c.nationality) ? c.foreignIdType : '주민등록번호'

function validate(c: Draft): Errors {
  const e: Errors = {}
  if (!c.role) e.role = '직책을 선택해 주세요.'
  if (!c.name.trim()) e.name = '성명을 입력해 주세요.'
  if (!c.nationality) e.nationality = '국적을 선택해 주세요.'
  const type = idTypeOf(c)
  if (type === '여권번호') {
    if (!isValidPassport(c.idNumber)) e.idNumber = '여권번호를 영문·숫자 6자리 이상으로 입력해 주세요.'
  } else if (!isValidPersonId(c.idNumber)) e.idNumber = `${type} 13자리를 확인해 주세요.`
  if (!c.address.trim()) e.address = '주소를 입력해 주세요.'
  if (c.phone && digitsOnly(c.phone).length < 9) e.phone = '연락처를 확인해 주세요.'
  return e
}

interface Props {
  title: string
  /** false를 돌려주면(중복 등) 입력값을 그대로 둠 */
  onAdd: (member: CrewInput) => boolean | void
  onError: (message: string) => void
}

/**
 * 승선원 명부 한 줄 입력 (최초 등록·승선 체크·명단 관리 공용)
 * 서식 칸: 직책 · 성명 · 주민등록번호 · 연락처 · 주소 · 면허 및 수첩 번호
 * 외국인은 외국인등록번호, 외국인등록 전이면 여권번호.
 * 연락처와 면허·수첩 번호는 없는 사람도 있어 선택. 직책·국적·번호 종류는 드롭다운.
 */
export default function CrewAddForm({ title, onAdd, onError }: Props) {
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const idType = idTypeOf(draft)

  function set<K extends keyof Draft>(key: K, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  /** 번호 종류가 바뀌면 형식이 달라서 입력한 번호를 비움 */
  function changeIdType(nationality: string, foreignIdType: IdType) {
    const changed = idTypeOf({ nationality, foreignIdType }) !== idType
    setDraft((prev) => ({ ...prev, nationality, foreignIdType, idNumber: changed ? '' : prev.idNumber }))
    setErrors((prev) => ({ ...prev, nationality: undefined, idNumber: undefined }))
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const next = validate(draft)
    setErrors(next)
    const first = Object.values(next).find(Boolean)
    if (first) return onError(first)
    const ok = onAdd({
      name: draft.name.trim(),
      role: draft.role,
      nationality: draft.nationality,
      idType,
      idNumber: draft.idNumber,
      address: draft.address.trim(),
      phone: draft.phone || undefined,
      licenseNo: draft.licenseNo.trim() || undefined,
    })
    if (ok !== false) setDraft(EMPTY)
  }

  return (
    <form className="form card" onSubmit={submit} noValidate>
      <h2>{title}</h2>
      <SelectField
        label="직책"
        options={CREW_ROLES}
        placeholder="직책 선택"
        value={draft.role}
        error={errors.role}
        onChange={(e) => set('role', e.target.value)}
      />
      <Field
        label="성명"
        placeholder="여권·외국인등록증과 같은 이름"
        value={draft.name}
        error={errors.name}
        onChange={(e) => set('name', e.target.value)}
      />
      <SelectField
        label="국적"
        options={NATIONALITIES}
        placeholder="국적 선택"
        value={draft.nationality}
        error={errors.nationality}
        onChange={(e) => changeIdType(e.target.value, draft.foreignIdType)}
      />
      {isForeign(draft.nationality) && (
        <div className="stack-sm">
          <SelectField
            label="신분 확인 번호"
            options={FOREIGN_ID_TYPES}
            value={draft.foreignIdType}
            onChange={(e) => changeIdType(draft.nationality, e.target.value as IdType)}
          />
          <p className="muted">외국인등록증을 아직 받지 못했으면 여권번호로 등록하고, 받은 뒤 바꿔 주세요.</p>
        </div>
      )}
      {idType === '여권번호' ? (
        <Field
          label="여권번호"
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="여권에 적힌 번호 · 예: C1234567"
          value={draft.idNumber}
          error={errors.idNumber}
          onChange={(e) => set('idNumber', formatPassport(e.target.value))}
        />
      ) : (
        <Field
          label={idType}
          inputMode="numeric"
          autoComplete="off"
          placeholder="13자리 숫자"
          value={draft.idNumber}
          error={errors.idNumber}
          onChange={(e) => set('idNumber', formatIdNumber(e.target.value))}
        />
      )}
      <Field
        label="주소"
        placeholder="외국인 선원은 국내 거소"
        value={draft.address}
        error={errors.address}
        onChange={(e) => set('address', e.target.value)}
      />
      <Field
        label="연락처 (선택)"
        type="tel"
        inputMode="numeric"
        placeholder="010-0000-0000"
        value={draft.phone}
        error={errors.phone}
        onChange={(e) => set('phone', formatPhone(e.target.value))}
      />
      <Field
        label="면허 및 수첩 번호 (선택)"
        placeholder="해기사 면허·선원수첩이 있으면 입력"
        value={draft.licenseNo}
        error={errors.licenseNo}
        onChange={(e) => set('licenseNo', e.target.value)}
      />
      <Button type="submit" variant="secondary">
        <Icon name="plus" size={20} />
        승선원 추가
      </Button>
    </form>
  )
}

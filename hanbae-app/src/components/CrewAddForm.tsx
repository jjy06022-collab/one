import { useState, type FormEvent } from 'react'
import Button from './Button'
import Field, { SelectField } from './Field'
import Icon from './Icon'
import { CREW_ROLES, NATIONALITIES } from '../app/constants'
import { digitsOnly, formatIdNumber, formatPhone, isValidPersonId } from '../app/utils'
import type { CrewInput } from '../app/types'

interface Draft {
  name: string
  role: string
  nationality: string
  idNumber: string
  address: string
  phone: string
  licenseNo: string
}
const EMPTY: Draft = { name: '', role: '', nationality: '', idNumber: '', address: '', phone: '', licenseNo: '' }
type Errors = Partial<Record<keyof Draft, string>>

/** 한국 국적이 아니면 외국인등록번호 */
const idLabel = (nationality: string) => (nationality && nationality !== '한국' ? '외국인등록번호' : '주민등록번호')

function validate(c: Draft): Errors {
  const e: Errors = {}
  if (!c.name.trim()) e.name = '성명을 입력해 주세요.'
  if (!c.role) e.role = '직책을 선택해 주세요.'
  if (!c.nationality) e.nationality = '국적을 선택해 주세요.'
  if (!isValidPersonId(c.idNumber)) e.idNumber = `${idLabel(c.nationality)} 13자리를 확인해 주세요.`
  if (!c.address.trim()) e.address = '주소를 입력해 주세요.'
  if (c.phone && digitsOnly(c.phone).length < 9) e.phone = '연락처를 확인해 주세요.'
  return e
}

interface Props {
  title: string
  onAdd: (member: CrewInput) => void
  onError: (message: string) => void
}

/**
 * 승선원 명부 한 줄 입력 (최초 등록·변동 신고 공용)
 * 서식 칸: 직책 · 성명 · 주민등록번호 · 연락처 · 주소 · 면허 및 수첩 번호
 * 연락처와 면허·수첩 번호는 없는 사람도 있어 선택. 직책·국적은 드롭다운.
 */
export default function CrewAddForm({ title, onAdd, onError }: Props) {
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})

  function set<K extends keyof Draft>(key: K, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const next = validate(draft)
    setErrors(next)
    const first = Object.values(next).find(Boolean)
    if (first) return onError(first)
    onAdd({
      name: draft.name.trim(),
      role: draft.role,
      nationality: draft.nationality,
      idNumber: draft.idNumber,
      address: draft.address.trim(),
      phone: draft.phone || undefined,
      licenseNo: draft.licenseNo.trim() || undefined,
    })
    setDraft(EMPTY)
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
        onChange={(e) => set('nationality', e.target.value)}
      />
      <Field
        label={idLabel(draft.nationality)}
        inputMode="numeric"
        autoComplete="off"
        placeholder="13자리 숫자"
        value={draft.idNumber}
        error={errors.idNumber}
        onChange={(e) => set('idNumber', formatIdNumber(e.target.value))}
      />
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

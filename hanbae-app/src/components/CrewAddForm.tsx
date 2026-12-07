import { useState, type FormEvent } from 'react'
import Button from './Button'
import Field, { SelectField } from './Field'
import Icon from './Icon'
import { CREW_ROLES, NATIONALITIES } from '../app/constants'
import { digitsOnly, formatBirth, formatPhone, isValidBirth } from '../app/utils'
import type { CrewInput } from '../app/types'

interface Draft {
  name: string
  role: string
  nationality: string
  birthDate: string
  phone: string
}
const EMPTY: Draft = { name: '', role: '', nationality: '', birthDate: '', phone: '' }
type Errors = Partial<Record<keyof Draft, string>>

function validate(c: Draft): Errors {
  const e: Errors = {}
  if (!c.name.trim()) e.name = '이름을 입력해 주세요.'
  if (!c.role) e.role = '직책을 선택해 주세요.'
  if (!c.nationality) e.nationality = '국적을 선택해 주세요.'
  if (!isValidBirth(c.birthDate)) e.birthDate = '생년월일 8자리를 입력해 주세요. 예: 19800101'
  if (c.phone && digitsOnly(c.phone).length < 9) e.phone = '휴대폰 번호를 확인해 주세요.'
  return e
}

interface Props {
  title: string
  onAdd: (member: CrewInput) => void
  onError: (message: string) => void
}

/**
 * 승선원 명부 한 줄 입력 — 이름·직책·국적·생년월일 필수, 연락처 선택 (최초 등록·변동 신고 공용)
 * 직책·국적은 드롭다운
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
    const first = Object.values(next)[0]
    if (first) return onError(first)
    onAdd({
      name: draft.name.trim(),
      role: draft.role,
      nationality: draft.nationality,
      birthDate: draft.birthDate,
      phone: draft.phone || undefined,
    })
    setDraft(EMPTY)
  }

  return (
    <form className="form card" onSubmit={submit} noValidate>
      <h2>{title}</h2>
      <Field
        label="이름"
        placeholder="이름"
        value={draft.name}
        error={errors.name}
        onChange={(e) => set('name', e.target.value)}
      />
      <SelectField
        label="직책"
        options={CREW_ROLES}
        placeholder="직책 선택"
        value={draft.role}
        error={errors.role}
        onChange={(e) => set('role', e.target.value)}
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
        label="생년월일"
        inputMode="numeric"
        placeholder="예: 19800101"
        value={draft.birthDate}
        error={errors.birthDate}
        onChange={(e) => set('birthDate', formatBirth(e.target.value))}
      />
      <Field
        label="휴대폰 번호 (선택)"
        type="tel"
        inputMode="numeric"
        placeholder="010-0000-0000"
        value={draft.phone}
        error={errors.phone}
        onChange={(e) => set('phone', formatPhone(e.target.value))}
      />
      <Button type="submit" variant="secondary">
        <Icon name="plus" size={20} />
        승선원 추가
      </Button>
    </form>
  )
}

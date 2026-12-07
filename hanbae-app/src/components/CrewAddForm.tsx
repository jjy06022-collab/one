import { useState, type FormEvent } from 'react'
import Button from './Button'
import Field, { SelectField } from './Field'
import Icon from './Icon'
import { CREW_ROLES, NATIONALITIES } from '../app/constants'
import type { CrewInput } from '../app/types'

const EMPTY: CrewInput = { name: '', role: '', nationality: '' }
type Errors = Partial<Record<keyof CrewInput, string>>

function validate(c: CrewInput): Errors {
  const e: Errors = {}
  if (!c.name.trim()) e.name = '이름을 입력해 주세요.'
  if (!c.role) e.role = '직책을 선택해 주세요.'
  if (!c.nationality) e.nationality = '국적을 선택해 주세요.'
  return e
}

interface Props {
  title: string
  onAdd: (member: CrewInput) => void
  onError: (message: string) => void
}

/** 승선원 한 명 입력 — 이름 + 직책·국적 드롭다운 (최초 등록·변동 신고 공용) */
export default function CrewAddForm({ title, onAdd, onError }: Props) {
  const [draft, setDraft] = useState<CrewInput>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})

  function set<K extends keyof CrewInput>(key: K, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const next = validate(draft)
    setErrors(next)
    const first = Object.values(next)[0]
    if (first) return onError(first)
    onAdd({ ...draft, name: draft.name.trim() })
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
      <Button type="submit" variant="secondary">
        <Icon name="plus" size={20} />
        승선원 추가
      </Button>
    </form>
  )
}

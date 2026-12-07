import { useState, type FormEvent } from 'react'
import Button from '../components/Button'
import Field from '../components/Field'
import Header from '../components/Header'
import { digitsOnly, formatPhone } from '../app/utils'
import type { AppStore } from '../app/store'

interface Form {
  name: string
  phone: string
  password: string
  passwordConfirm: string
  agreed: boolean
}

type Errors = Partial<Record<keyof Form, string>>

const EMPTY: Form = { name: '', phone: '', password: '', passwordConfirm: '', agreed: false }

function validate(f: Form): Errors {
  const errors: Errors = {}
  if (!f.name.trim()) errors.name = '이름을 입력해 주세요.'
  if (digitsOnly(f.phone).length < 9) errors.phone = '휴대폰 번호를 입력해 주세요.'
  if (f.password.length < 8) errors.password = '비밀번호를 8자리 이상 입력해 주세요.'
  else if (f.password !== f.passwordConfirm) errors.passwordConfirm = '비밀번호가 일치하지 않아요.'
  if (!f.agreed) errors.agreed = '필수 약관에 동의해 주세요.'
  return errors
}

export default function SignupScreen({ store }: { store: AppStore }) {
  const { login, navigate, showToast } = store
  const [form, setForm] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    // 입력을 고치면 해당 오류는 지움
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const next = validate(form)
    setErrors(next)
    const first = Object.values(next)[0]
    if (first) {
      showToast(first, 'error')
      return
    }
    login({ name: form.name.trim(), phone: form.phone })
    showToast('선장 계정이 만들어졌어요.')
  }

  return (
    <div className="screen">
      <Header title="선장 계정 만들기" onBack={() => navigate('login')} />
      <main className="screen-body">
        <form className="form" onSubmit={handleSubmit} noValidate>
          <Field
            label="이름"
            autoComplete="name"
            placeholder="이름"
            value={form.name}
            error={errors.name}
            onChange={(e) => set('name', e.target.value)}
          />
          <Field
            label="휴대폰 번호"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="010-0000-0000"
            value={form.phone}
            error={errors.phone}
            onChange={(e) => set('phone', formatPhone(e.target.value))}
          />
          <Field
            label="비밀번호"
            type="password"
            autoComplete="new-password"
            placeholder="8자리 이상"
            value={form.password}
            error={errors.password}
            onChange={(e) => set('password', e.target.value)}
          />
          <Field
            label="비밀번호 확인"
            type="password"
            autoComplete="new-password"
            placeholder="비밀번호 다시 입력"
            value={form.passwordConfirm}
            error={errors.passwordConfirm}
            onChange={(e) => set('passwordConfirm', e.target.value)}
          />

          <div className="field">
            <label className="checkbox">
              <input
                type="checkbox"
                checked={form.agreed}
                aria-invalid={errors.agreed ? true : undefined}
                onChange={(e) => set('agreed', e.target.checked)}
              />
              <span>(필수) 서비스 이용약관 및 개인정보 수집·이용에 동의합니다.</span>
            </label>
            {errors.agreed && (
              <p className="field-error" role="alert">
                {errors.agreed}
              </p>
            )}
          </div>

          <Button type="submit">계정 만들기</Button>
        </form>
      </main>
    </div>
  )
}

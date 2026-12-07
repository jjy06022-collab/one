import { useState, type FormEvent } from 'react'
import Button from '../components/Button'
import Field from '../components/Field'
import { APP_ICON } from '../app/constants'
import { formatPhone } from '../app/utils'
import type { AppStore } from '../app/store'

/** 선장 전용 로그인 — 사용자 유형 선택 없음 */
export default function LoginScreen({ store }: { store: AppStore }) {
  const { login, navigate } = store
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    // 프로토타입: 서버 인증 없이 바로 홈으로 이동
    login({ name: '김○○', phone: phone || '010-1234-5678' })
  }

  return (
    <main className="screen auth">
      <div className="auth-brand">
        <img src={APP_ICON} alt="" width={56} height={56} />
        <h1>로그인</h1>
        <p>등록된 선장 계정으로 로그인해 주세요.</p>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field
          label="휴대폰 번호"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="010-0000-0000"
          value={phone}
          onChange={(e) => setPhone(formatPhone(e.target.value))}
        />
        <Field
          label="비밀번호"
          type="password"
          autoComplete="current-password"
          placeholder="비밀번호"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit">로그인</Button>
      </form>

      <div className="auth-switch">
        <span>처음 이용하시나요?</span>
        <Button variant="text" onClick={() => navigate('signup')}>
          계정 만들기
        </Button>
      </div>
    </main>
  )
}

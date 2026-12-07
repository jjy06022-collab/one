import { useEffect, useState, type FormEvent } from 'react'
import Button from '../components/Button'
import Field, { SelectField } from '../components/Field'
import Header from '../components/Header'
import Icon from '../components/Icon'
import { LICENSE_TYPES } from '../app/constants'
import { digitsOnly, formatPhone, isValidPersonId } from '../app/utils'
import type { AppStore } from '../app/store'

/**
 * 선장 계정 만들기 — ① 휴대폰 본인 확인 → ② 선장 자격(면허·어선) → ③ 비밀번호 · 약관
 * 자격 확인: 면허 종류·번호·면허증 사진과 승선할 어선을 받음. 해기사 면허 자료와의 실제 대조는
 * 서버 연동 후 처리하고, 지금은 형식과 첨부만 확인함. 사진은 기기 안에서 미리보기만 함.
 * 본인 확인은 실제 서비스(PASS·통신사 본인확인기관) 연동 전이라 앱 안에서 인증번호를 만들어
 * 토스트로 보여 줌. 서버를 붙이면 sendCode / 확인 부분만 API 호출로 바꾸면 됨.
 */
const CARRIERS = ['SKT', 'KT', 'LG U+', 'SKT 알뜰폰', 'KT 알뜰폰', 'LG U+ 알뜰폰'] as const
const CODE_TTL = 180 // 인증번호 유효 시간(초)

interface Form {
  name: string
  /** 주민등록번호 앞 7자리 (생년월일 6자리 + 뒷자리 첫 숫자) */
  idFront: string
  carrier: string
  phone: string
  code: string
  licenseType: string
  licenseNo: string
  vesselNumber: string
  vesselName: string
  password: string
  passwordConfirm: string
  agreed: boolean
}
type Errors = Partial<Record<keyof Form | 'photo', string>>

/** 면허증 사진 — 미리보기용 주소 */
interface Photo {
  url: string
  name: string
}
const MAX_PHOTO_MB = 10

const EMPTY: Form = {
  name: '',
  idFront: '',
  carrier: '',
  phone: '',
  code: '',
  licenseType: '',
  licenseNo: '',
  vesselNumber: '',
  vesselName: '',
  password: '',
  passwordConfirm: '',
  agreed: false,
}

/** 680412-1 형식 */
function formatIdFront(value: string) {
  const d = digitsOnly(value).slice(0, 7)
  return d.length <= 6 ? d : `${d.slice(0, 6)}-${d.slice(6)}`
}

function validateIdentity(f: Form): Errors {
  const e: Errors = {}
  if (!f.name.trim()) e.name = '이름을 입력해 주세요.'
  // 앞 7자리만으로 생년월일·성별 숫자가 맞는지 확인 (뒷자리는 임의로 채워 검사)
  if (!isValidPersonId(digitsOnly(f.idFront) + '000000')) e.idFront = '생년월일 6자리와 뒷자리 첫 숫자를 확인해 주세요.'
  if (!f.carrier) e.carrier = '통신사를 선택해 주세요.'
  if (!/^01\d{8,9}$/.test(digitsOnly(f.phone))) e.phone = '휴대폰 번호를 확인해 주세요.'
  return e
}

function validateAccount(f: Form, photo: Photo | null): Errors {
  const e: Errors = {}
  if (!f.licenseType) e.licenseType = '면허 종류를 선택해 주세요.'
  if (f.licenseNo.trim().length < 4) e.licenseNo = '면허번호를 확인해 주세요.'
  if (!photo) e.photo = '면허증 사진을 첨부해 주세요.'
  if (!f.vesselNumber.trim()) e.vesselNumber = '어선번호를 입력해 주세요.'
  if (!f.vesselName.trim()) e.vesselName = '선명을 입력해 주세요.'
  if (f.password.length < 8) e.password = '비밀번호를 8자리 이상 입력해 주세요.'
  else if (f.password !== f.passwordConfirm) e.passwordConfirm = '비밀번호가 일치하지 않아요.'
  if (!f.agreed) e.agreed = '필수 약관에 동의해 주세요.'
  return e
}

const firstError = (e: Errors) => Object.values(e).find(Boolean)
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function SignupScreen({ store }: { store: AppStore }) {
  const { login, navigate, showToast } = store
  const [form, setForm] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  /** 보낸 인증번호와 남은 시간 — null이면 아직 안 보냄 */
  const [sent, setSent] = useState<{ code: string; left: number } | null>(null)
  const [verified, setVerified] = useState(false)
  const [photo, setPhoto] = useState<Photo | null>(null)

  // 사진을 바꾸거나 화면을 떠나면 미리보기 주소 해제
  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url)
  }, [photo])

  function pickPhoto(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) return showToast('사진 파일만 첨부할 수 있어요.', 'error')
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) return showToast(`${MAX_PHOTO_MB}MB 이하 사진을 첨부해 주세요.`, 'error')
    setPhoto({ url: URL.createObjectURL(file), name: file.name })
    if (errors.photo) setErrors((prev) => ({ ...prev, photo: undefined }))
  }

  // 인증번호 남은 시간 1초씩 줄이기
  const counting = sent !== null && sent.left > 0 && !verified
  useEffect(() => {
    if (!counting) return
    const timer = window.setInterval(
      () => setSent((prev) => (prev && prev.left > 0 ? { ...prev, left: prev.left - 1 } : prev)),
      1000,
    )
    return () => window.clearInterval(timer)
  }, [counting])

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    // 입력을 고치면 해당 오류는 지움
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  /** 본인 확인 정보가 바뀌면 보낸 인증번호는 무효 */
  function setIdentity<K extends 'name' | 'idFront' | 'carrier' | 'phone'>(key: K, value: Form[K]) {
    set(key, value)
    if (sent) {
      setSent(null)
      set('code', '')
    }
  }

  function sendCode() {
    const next = validateIdentity(form)
    setErrors(next)
    const first = firstError(next)
    if (first) return showToast(first, 'error')
    const code = String(Math.floor(100000 + Math.random() * 900000))
    setSent({ code, left: CODE_TTL })
    set('code', '')
    showToast(`인증번호 ${code} (데모: 실제 문자는 보내지 않아요)`)
  }

  function confirmCode() {
    if (!sent) return
    if (sent.left === 0) return showToast('인증 시간이 지났어요. 인증번호를 다시 받아 주세요.', 'error')
    if (form.code !== sent.code) {
      setErrors((prev) => ({ ...prev, code: '인증번호가 맞지 않아요.' }))
      return showToast('인증번호가 맞지 않아요.', 'error')
    }
    setVerified(true)
    showToast('본인 확인이 끝났어요.')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!verified) return showToast('휴대폰 본인 확인을 먼저 해 주세요.', 'error')
    const next = validateAccount(form, photo)
    setErrors(next)
    const first = firstError(next)
    if (first) return showToast(first, 'error')
    login(
      {
        name: form.name.trim(),
        phone: form.phone,
        // 앞 7자리만 저장 — 최초 등록 때 뒷자리만 이어서 입력
        idNumber: form.idFront,
        license: { type: form.licenseType, number: form.licenseNo.trim(), photoAttached: true },
      },
      { number: form.vesselNumber.trim(), name: form.vesselName.trim() },
    )
    showToast('선장 계정이 만들어졌어요.')
  }

  return (
    <div className="screen">
      <Header title="선장 계정 만들기" onBack={() => navigate('login')} />
      <main className="screen-body">
        <form className="form" onSubmit={handleSubmit} noValidate>
          <div>
            <h2 className="section-title">휴대폰으로 본인 확인을 해 주세요</h2>
            <p className="muted">선장님 명의의 휴대폰으로 확인해요.</p>
          </div>

          <Field
            label="이름"
            autoComplete="name"
            placeholder="이름"
            readOnly={verified}
            value={form.name}
            error={errors.name}
            onChange={(e) => setIdentity('name', e.target.value)}
          />
          <Field
            label="주민등록번호 앞 7자리"
            inputMode="numeric"
            autoComplete="off"
            placeholder="생년월일 6자리 - 뒷자리 첫 숫자"
            readOnly={verified}
            value={form.idFront}
            error={errors.idFront}
            onChange={(e) => setIdentity('idFront', formatIdFront(e.target.value))}
          />
          <SelectField
            label="통신사"
            options={CARRIERS}
            placeholder="통신사 선택"
            disabled={verified}
            value={form.carrier}
            error={errors.carrier}
            onChange={(e) => setIdentity('carrier', e.target.value)}
          />
          <Field
            label="휴대폰 번호"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="010-0000-0000"
            readOnly={verified}
            value={form.phone}
            error={errors.phone}
            onChange={(e) => setIdentity('phone', formatPhone(e.target.value))}
          />

          {verified ? (
            <p className="verified" role="status">
              <Icon name="check" size={20} />
              본인 확인 완료
            </p>
          ) : (
            <>
              <Button variant="secondary" onClick={sendCode}>
                {sent ? '인증번호 다시 받기' : '인증번호 받기'}
              </Button>
              {sent && (
                <div className="stack-sm">
                  <Field
                    label={sent.left > 0 ? `인증번호 · ${mmss(sent.left)} 남음` : '인증번호 · 시간 초과'}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="숫자 6자리"
                    value={form.code}
                    error={errors.code}
                    onChange={(e) => set('code', digitsOnly(e.target.value).slice(0, 6))}
                  />
                  <Button onClick={confirmCode} disabled={form.code.length !== 6}>
                    인증 확인
                  </Button>
                </div>
              )}
            </>
          )}

          {verified && (
            <>
              <div>
                <h2 className="section-title">선장 자격을 확인해 주세요</h2>
                <p className="muted">면허증에 적힌 이름이 본인 확인한 이름({form.name.trim()})과 같아야 해요.</p>
              </div>
              <SelectField
                label="면허 종류"
                options={LICENSE_TYPES}
                placeholder="면허 종류 선택"
                value={form.licenseType}
                error={errors.licenseType}
                onChange={(e) => set('licenseType', e.target.value)}
              />
              <Field
                label="면허번호"
                autoComplete="off"
                placeholder="면허증에 적힌 번호"
                value={form.licenseNo}
                error={errors.licenseNo}
                onChange={(e) => set('licenseNo', e.target.value)}
              />
              <div className="field">
                <span className="field-label">면허증 사진</span>
                <label className={`photo-pick${photo ? ' has-photo' : ''}${errors.photo ? ' is-error' : ''}`}>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="sr-only"
                    onChange={(e) => {
                      pickPhoto(e.target.files?.[0])
                      e.target.value = ''
                    }}
                  />
                  {photo ? (
                    <>
                      <img src={photo.url} alt="첨부한 면허증 사진" />
                      <span>다른 사진으로 바꾸기</span>
                    </>
                  ) : (
                    <>
                      <Icon name="plus" size={24} />
                      <span>면허증 앞면 찍기 · 사진 고르기</span>
                    </>
                  )}
                </label>
                {errors.photo && (
                  <p className="field-error" role="alert">
                    {errors.photo}
                  </p>
                )}
              </div>
              <Field
                label="어선번호"
                autoComplete="off"
                placeholder="선장으로 타는 어선 · 예: JJB-2024-001"
                value={form.vesselNumber}
                error={errors.vesselNumber}
                onChange={(e) => set('vesselNumber', e.target.value)}
              />
              <Field
                label="선명"
                autoComplete="off"
                placeholder="예: 제주 ○○호"
                value={form.vesselName}
                error={errors.vesselName}
                onChange={(e) => set('vesselName', e.target.value)}
              />

              <h2 className="section-title">비밀번호를 정해 주세요</h2>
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
                  <span>(필수) 서비스 이용약관, 개인정보 수집·이용, 본인확인 서비스 이용에 동의합니다.</span>
                </label>
                {errors.agreed && (
                  <p className="field-error" role="alert">
                    {errors.agreed}
                  </p>
                )}
              </div>

              <Button type="submit">계정 만들기</Button>
            </>
          )}
        </form>
      </main>
    </div>
  )
}

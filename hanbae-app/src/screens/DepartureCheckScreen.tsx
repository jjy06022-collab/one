import { useState } from 'react'
import Button from '../components/Button'
import Header from '../components/Header'
import Icon from '../components/Icon'
import type { AppStore } from '../app/store'

/**
 * 출항 전 승선 확인 — 명부(신고한 인원)와 지금 배에 탄 사람이 같은지 한 명씩 확인
 * 같으면 출항, 다르면 변동 신고로 명부를 먼저 고치게 함 (예: 신고 8명인데 실제 11명 승선)
 * 확인 결과(일치/불일치)는 기관용 데이터 패널의 '출항 전 명부 일치율'로 쌓임
 */
export default function DepartureCheckScreen({ store }: { store: AppStore }) {
  const { state, navigate, depart, fixMismatch, showToast } = store
  const roster = state.crew.filter((m) => m.aboard)
  const [checked, setChecked] = useState<string[]>([])
  // 명부에 없는 사람도 탔는지 — 답을 골라야 출항 가능
  const [extra, setExtra] = useState<'yes' | 'no' | null>(null)

  const missing = roster.filter((m) => !checked.includes(m.id))
  const allChecked = missing.length === 0
  const mismatch = extra !== null && (!allChecked || extra === 'yes')

  function toggle(id: string) {
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function submit() {
    if (extra === null) return showToast('명부에 없는 사람이 탔는지 골라 주세요.', 'error')
    if (mismatch) return showToast('명부와 실제가 달라요. 변동 신고로 먼저 고쳐 주세요.', 'error')
    depart(roster.length)
  }

  return (
    <div className="screen">
      <Header title="출항 전 승선 확인" onBack={() => navigate('home')} />
      <div className="screen-body stack">
        <div>
          <h2 className="section-title">지금 배에 탄 사람을 확인해 주세요</h2>
          <p className="muted">신고한 명부와 실제 인원이 같아야 사고 때 바로 구조할 수 있어요.</p>
        </div>

        <section className="card" aria-labelledby="roster-title">
          <div className="card-head">
            <h2 id="roster-title">신고한 명부</h2>
            <span className={`chip${allChecked ? ' chip-blue' : ''}`}>
              명부 {roster.length}명 · 확인 {checked.length}명
            </span>
          </div>
          <ul className="check-list">
            {roster.map((m) => (
              <li key={m.id}>
                <label className={`check-row${checked.includes(m.id) ? ' is-on' : ''}`}>
                  <input type="checkbox" checked={checked.includes(m.id)} onChange={() => toggle(m.id)} />
                  <span className="crew-avatar" aria-hidden="true">
                    {m.name.charAt(0)}
                  </span>
                  <span className="crew-info">
                    <strong>{m.name}</strong>
                    <span>
                      {m.role} · {m.nationality}
                    </span>
                  </span>
                  <span className="check-state">{checked.includes(m.id) ? '탔어요' : '확인 전'}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section className="card" aria-labelledby="extra-title">
          <h2 id="extra-title">명부에 없는 사람도 탔나요?</h2>
          <div className="segmented" role="radiogroup" aria-labelledby="extra-title">
            <button type="button" role="radio" aria-checked={extra === 'no'} onClick={() => setExtra('no')}>
              아니요
            </button>
            <button type="button" role="radio" aria-checked={extra === 'yes'} onClick={() => setExtra('yes')}>
              네, 더 탔어요
            </button>
          </div>
        </section>

        {mismatch && (
          <section className="mismatch" role="alert">
            <Icon name="bell" size={20} />
            <div>
              <strong>명부와 실제 인원이 달라요</strong>
              <ul>
                {missing.length > 0 && <li>안 탄 사람: {missing.map((m) => m.name).join(', ')}</li>}
                {extra === 'yes' && <li>명부에 없는 사람이 탔어요</li>}
              </ul>
              <p>변동 신고로 명부를 먼저 고친 뒤 출항해 주세요.</p>
            </div>
          </section>
        )}

        {mismatch ? (
          <Button
            onClick={() =>
              fixMismatch(
                roster.length,
                missing.map((m) => m.id),
                extra === 'yes',
              )
            }
          >
            변동 신고로 명부 고치기
          </Button>
        ) : (
          <Button onClick={submit}>명부대로 탔어요 · 출항하기</Button>
        )}
      </div>
    </div>
  )
}

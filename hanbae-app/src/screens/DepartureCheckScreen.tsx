import { useState } from 'react'
import Button from '../components/Button'
import ConsentCheck from '../components/ConsentCheck'
import CrewAddForm from '../components/CrewAddForm'
import CrewCard from '../components/CrewCard'
import Header from '../components/Header'
import type { AppStore } from '../app/store'
import { checkCrewList, sameId } from '../app/utils'
import type { CrewInput } from '../app/types'

/**
 * 출항 승선 체크 — 미리 등록한 선원 명단에서 온 사람만 체크하고 출항 (출석 체크)
 * 처음에는 모두 체크가 꺼져 있고, 체크한 사람이 그대로 이번 출항의 승선 신고가 됨.
 * 안 온 사람은 따로 신고하지 않아도 되고, 처음 온 사람은 여기서 바로 추가
 * 출항한 뒤에 들어오면 잘못 체크한 인원을 고치는 화면이 됨
 * (오늘만 타는 일일 선원은 입항하면 빠지고, 계속 일할 사람은 선원 명단에 남음).
 */
export default function DepartureCheckScreen({ store }: { store: AppStore }) {
  const { state, navigate, depart, fixBoarding, showToast } = store
  const atSea = state.voyage.status === 'sea'
  // 고칠 때는 지금 탄 일일 선원도 함께 보여 줌
  const roster = state.crew.filter((m) => !m.left && (atSea || !m.daily))
  // 처음에는 로그인한 선장만 체크, 고칠 때는 지금 탄 사람이 체크된 상태
  const [checked, setChecked] = useState<string[]>(() =>
    roster.filter((m) => (atSea ? m.aboard : m.role === '선장')).map((m) => m.id),
  )
  // 명단에 없는 사람도 왔는지 — 답을 골라야 출항 가능 (신고 8명·실제 11명 같은 일을 막는 칸)
  const [extra, setExtra] = useState<'yes' | 'no' | null>(atSea ? 'no' : null)
  const [added, setAdded] = useState<CrewInput[]>([])
  // 추가할 사람이 오늘만 타는 일일 선원인지
  const [daily, setDaily] = useState(true)
  const [consent, setConsent] = useState(false)

  const newcomers = extra === 'yes' ? added : []
  const total = checked.length + newcomers.length
  const absent = roster.length - checked.length

  function toggle(id: string) {
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function addCrew(member: CrewInput) {
    const existing = state.crew.find((m) => sameId(m.idNumber, member.idNumber))
    const duplicate = existing
      ? existing.left
        ? `${existing.name} 님은 그만둔 선원이에요. 선원 명단 관리에서 다시 넣어 주세요.`
        : `${existing.name} 님은 명단에 있어요. 위에서 체크해 주세요.`
      : added.some((m) => sameId(m.idNumber, member.idNumber))
        ? '이미 추가한 선원이에요.'
        : null
    if (duplicate) {
      showToast(duplicate, 'error')
      return false
    }
    setAdded((prev) => [...prev, { ...member, daily }])
    showToast(`${member.name} 님을 추가했어요.`)
  }

  function submit() {
    if (total === 0) return showToast('타는 사람을 체크해 주세요.', 'error')
    if (extra === null) return showToast('명단에 없는 사람도 왔는지 골라 주세요.', 'error')
    if (extra === 'yes' && added.length === 0) return showToast('처음 온 사람을 추가해 주세요.', 'error')
    const aboard = [...roster.filter((m) => checked.includes(m.id)), ...newcomers]
    const problem = checkCrewList(aboard, state.vessel.maxCrew)
    if (problem) return showToast(problem, 'error')
    if (newcomers.length > 0 && !consent) return showToast('새 선원 개인정보 동의를 확인해 주세요.', 'error')
    if (atSea) fixBoarding(checked, newcomers)
    else depart(checked, newcomers)
  }

  return (
    <div className="screen">
      <Header title={atSea ? '탄 사람 고치기' : '출항 승선 체크'} onBack={() => navigate('home')} />
      <div className="screen-body stack">
        <div>
          <h2 className="section-title">{atSea ? '실제로 탄 사람만 남겨 주세요' : '이번에 타는 사람만 체크해 주세요'}</h2>
          <p className="muted">
            {atSea ? '고치면 해경 화면의 승선 명부도 바로 바뀌어요.' : '나갈 때마다 체크하면 그대로 승선 신고가 돼요.'}
          </p>
        </div>

        <section className="card" aria-labelledby="roster-title">
          <div className="card-head">
            <h2 id="roster-title">선원 명단</h2>
            <span className={`chip${checked.length > 0 ? ' chip-blue' : ''}`}>
              전체 {roster.length}명 · 체크 {checked.length}명
            </span>
          </div>
          {roster.length === 0 ? (
            <>
              <p className="empty">등록된 선원이 없어요. 선원 명단부터 등록해 주세요.</p>
              <Button onClick={() => navigate('initialRegistration')}>선원 명단 등록</Button>
            </>
          ) : (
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
                    <span className="check-state">{checked.includes(m.id) ? (atSea ? '탔어요' : '왔어요') : atSea ? '안 탔어요' : '체크 전'}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card" aria-labelledby="extra-title">
          <h2 id="extra-title">{atSea ? '명단에 없는 사람도 탔나요?' : '명단에 없는 사람도 왔나요?'}</h2>
          <div className="segmented" role="radiogroup" aria-labelledby="extra-title">
            <button type="button" role="radio" aria-checked={extra === 'no'} onClick={() => setExtra('no')}>
              아니요
            </button>
            <button type="button" role="radio" aria-checked={extra === 'yes'} onClick={() => setExtra('yes')}>
              네, 추가할게요
            </button>
          </div>
        </section>

        {newcomers.length > 0 && (
          <section className="card" aria-labelledby="added-title">
            <div className="card-head">
              <h2 id="added-title">처음 온 사람</h2>
              <span className="chip chip-blue">{newcomers.length}명</span>
            </div>
            <ul className="crew-list">
              {newcomers.map((m, i) => (
                <CrewCard
                  key={`${m.name}-${i}`}
                  member={m}
                  tag={m.daily ? { label: '오늘만', tone: 'gray' } : { label: '계속', tone: 'blue' }}
                  onRemove={() => setAdded((prev) => prev.filter((_, j) => j !== i))}
                />
              ))}
            </ul>
          </section>
        )}
        {extra === 'yes' && (
          <>
            <section className="card" aria-labelledby="kind-title">
              <h2 id="kind-title">오늘만 타나요, 계속 일하나요?</h2>
              <div className="segmented" role="radiogroup" aria-labelledby="kind-title">
                <button type="button" role="radio" aria-checked={daily} onClick={() => setDaily(true)}>
                  오늘만 타요
                </button>
                <button type="button" role="radio" aria-checked={!daily} onClick={() => setDaily(false)}>
                  계속 일해요
                </button>
              </div>
              <p className="muted">
                {daily ? '입항하면 명단에서 자동으로 빠져요.' : '선원 명단에 남아서 다음부터는 체크만 하면 돼요.'}
              </p>
            </section>
            <CrewAddForm title="처음 온 사람 추가" onAdd={addCrew} onError={(m) => showToast(m, 'error')} />
          </>
        )}
        {newcomers.length > 0 && <ConsentCheck count={newcomers.length} checked={consent} onChange={setConsent} />}

        {total > 0 && absent > 0 && (
          <p className="info-note" role="note">
            체크 안 한 {absent}명은 이번 승선 명부에서 빠져요. 따로 신고하지 않아도 돼요.
          </p>
        )}

        <Button onClick={submit}>{atSea ? `${total}명으로 고치기` : total > 0 ? `${total}명 신고하고 출항하기` : '신고하고 출항하기'}</Button>
      </div>
    </div>
  )
}

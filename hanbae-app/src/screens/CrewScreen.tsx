import Button from '../components/Button'
import Header from '../components/Header'
import CrewCard from '../components/CrewCard'
import Icon from '../components/Icon'
import { registeredCrew, type AppStore } from '../app/store'

/** 승선원 탭 — 우리 배 선원 명단. 출항 중이면 이번에 탄 사람과 안 탄 사람으로 나눠 보여 줌 */
export default function CrewScreen({ store }: { store: AppStore }) {
  const { state, navigate } = store
  const atSea = state.voyage.status === 'sea'
  const registered = registeredCrew(state.crew)
  const aboard = state.crew.filter((m) => m.aboard)
  const groups = [
    ...(atSea
      ? [
          { id: 'aboard', title: '승선 중', list: aboard, muted: false },
          { id: 'absent', title: '이번에 안 탐', list: registered.filter((m) => !m.aboard), muted: true },
        ]
      : [{ id: 'registered', title: '우리 배 선원', list: registered, muted: false }]),
    { id: 'left', title: '그만둔 선원', list: state.crew.filter((m) => m.left), muted: true },
  ].filter((g) => g.list.length > 0)

  return (
    <div className="screen">
      <Header title="승선원" />
      <div className="screen-body stack">
        <section className="summary-tile" aria-label="승선 현황">
          <div>
            <p className="summary-label">
              {state.vessel.name} · {state.vessel.number}
            </p>
            <p className="summary-count">
              <strong>{atSea ? aboard.length : registered.length}</strong>명 {atSea ? '승선 중' : '등록'}
            </p>
          </div>
          {atSea && <span className="chip">등록 {registered.length}명</span>}
        </section>

        {state.crew.length === 0 ? (
          <>
            <p className="empty">아직 등록된 선원이 없어요.</p>
            <Button onClick={() => navigate('initialRegistration')}>최초 승선원 등록</Button>
          </>
        ) : (
          <>
            {groups.map((g) => (
              <section key={g.id} className="card" aria-labelledby={`${g.id}-title`}>
                <div className="card-head">
                  <h2 id={`${g.id}-title`}>{g.title}</h2>
                  <span className={`chip${g.muted ? '' : ' chip-blue'}`}>{g.list.length}명</span>
                </div>
                <ul className="crew-list">
                  {g.list.map((m) => (
                    <CrewCard
                      key={m.id}
                      member={m}
                      muted={g.muted}
                      tag={m.daily ? { label: '오늘만', tone: 'gray' } : undefined}
                    />
                  ))}
                </ul>
              </section>
            ))}

            <Button onClick={() => navigate('crewChange')}>
              <Icon name="swap" size={20} />
              선원 명단 관리
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

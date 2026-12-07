import Button from '../components/Button'
import Header from '../components/Header'
import CrewCard from '../components/CrewCard'
import Icon from '../components/Icon'
import type { AppStore } from '../app/store'

/** 승선원 탭 — 지금 배에 탄 사람과 하선한 사람 */
export default function CrewScreen({ store }: { store: AppStore }) {
  const { state, navigate } = store
  const aboard = state.crew.filter((m) => m.aboard)
  const ashore = state.crew.filter((m) => !m.aboard)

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
              <strong>{aboard.length}</strong>명 승선 중
            </p>
          </div>
          {ashore.length > 0 && <span className="chip">하선 {ashore.length}명</span>}
        </section>

        {state.crew.length === 0 ? (
          <>
            <p className="empty">아직 등록된 승선원이 없어요.</p>
            <Button onClick={() => navigate('initialRegistration')}>최초 승선원 등록</Button>
          </>
        ) : (
          <>
            <section className="card" aria-labelledby="aboard-title">
              <div className="card-head">
                <h2 id="aboard-title">승선 중</h2>
                <span className="chip chip-blue">{aboard.length}명</span>
              </div>
              {aboard.length === 0 ? (
                <p className="empty">지금 승선 중인 사람이 없어요.</p>
              ) : (
                <ul className="crew-list">
                  {aboard.map((m) => (
                    <CrewCard key={m.id} member={m} />
                  ))}
                </ul>
              )}
            </section>

            {ashore.length > 0 && (
              <section className="card" aria-labelledby="ashore-title">
                <div className="card-head">
                  <h2 id="ashore-title">하선</h2>
                  <span className="chip">{ashore.length}명</span>
                </div>
                <ul className="crew-list">
                  {ashore.map((m) => (
                    <CrewCard key={m.id} member={m} muted />
                  ))}
                </ul>
              </section>
            )}

            <Button onClick={() => navigate('crewChange')}>
              <Icon name="swap" size={20} />
              승선원 변동 신고
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

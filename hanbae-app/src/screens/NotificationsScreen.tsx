import { useEffect, useState } from 'react'
import Header from '../components/Header'
import Icon from '../components/Icon'
import type { AppStore } from '../app/store'

/** 알림 — 들어오면 모두 읽음 처리, 이번에 처음 본 알림만 '새 알림'으로 표시 */
export default function NotificationsScreen({ store }: { store: AppStore }) {
  const { state, readAllNotices } = store
  const [fresh] = useState(() => new Set(state.notices.filter((n) => !n.read).map((n) => n.id)))

  useEffect(() => {
    readAllNotices()
  }, [readAllNotices])

  return (
    <div className="screen">
      <Header title="알림" />
      <div className="screen-body stack">
        {state.notices.length === 0 ? (
          <p className="empty">새 알림이 없어요.</p>
        ) : (
          <ul className="history-list">
            {state.notices.map((n) => (
              <li key={n.id} className={`notice-row${fresh.has(n.id) ? ' is-new' : ''}`}>
                <span className="action-icon tone-gray">
                  <Icon name="bell" />
                </span>
                <span className="action-text">
                  <strong>
                    {fresh.has(n.id) && <span className="new-dot">새 알림</span>}
                    {n.title}
                  </strong>
                  <span>{n.body}</span>
                  <span className="receipt">{n.date}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

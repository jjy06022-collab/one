import { TABS } from '../app/constants'
import type { TabId } from '../app/types'
import Icon, { type IconName } from './Icon'

const TAB_ICONS: Record<TabId, IconName> = {
  home: 'home',
  crew: 'crew',
  history: 'list',
  notifications: 'bell',
}

interface Props {
  active: TabId
  onSelect: (tab: TabId) => void
  /** 안 읽은 알림 수 */
  unread: number
}

export default function BottomNav({ active, onSelect, unread }: Props) {
  return (
    <nav className="bottom-nav" aria-label="주요 메뉴">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className="bottom-nav-item"
          aria-current={tab.id === active ? 'page' : undefined}
          onClick={() => onSelect(tab.id)}
        >
          <span className="nav-icon">
            <Icon name={TAB_ICONS[tab.id]} size={24} />
            {tab.id === 'notifications' && unread > 0 && (
              <span className="nav-badge" aria-hidden="true">
                {unread}
              </span>
            )}
          </span>
          {tab.label}
          {tab.id === 'notifications' && unread > 0 && <span className="sr-only">, 안 읽은 알림 {unread}개</span>}
        </button>
      ))}
    </nav>
  )
}

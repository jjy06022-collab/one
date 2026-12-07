import { TABS } from '../app/constants'
import type { TabId } from '../app/types'

interface Props {
  active: TabId
  onSelect: (tab: TabId) => void
}

export default function BottomNav({ active, onSelect }: Props) {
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
          {tab.label}
        </button>
      ))}
    </nav>
  )
}

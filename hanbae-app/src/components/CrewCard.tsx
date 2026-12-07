import Icon from './Icon'
import type { CrewInput } from '../app/types'

interface Props {
  member: CrewInput
  /** 있으면 오른쪽에 삭제 버튼 표시 */
  onRemove?: () => void
}

/** 승선원 한 명 — 이니셜 원 + 이름 + 직책·국적 */
export default function CrewCard({ member, onRemove }: Props) {
  return (
    <li className="crew-row">
      <span className="crew-avatar" aria-hidden="true">
        {member.name.charAt(0)}
      </span>
      <div className="crew-info">
        <strong>{member.name}</strong>
        <span>
          {member.role} · {member.nationality}
        </span>
      </div>
      {onRemove && (
        <button type="button" className="icon-btn" aria-label={`${member.name} 삭제`} onClick={onRemove}>
          <Icon name="close" size={20} />
        </button>
      )}
    </li>
  )
}

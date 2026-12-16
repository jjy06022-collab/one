import type { ReactNode } from 'react'
import Icon from './Icon'
import { birthYearFromId } from '../app/utils'
import type { CrewInput } from '../app/types'

interface Props {
  member: CrewInput
  /** 있으면 오른쪽에 삭제 버튼 표시 */
  onRemove?: () => void
  /** 이름 옆 상태 표시 (예: 제외 예정) */
  tag?: { label: string; tone: 'blue' | 'red' | 'gray' }
  /** 오른쪽 동작 버튼 (삭제 대신) */
  action?: ReactNode
  /** 안 탄 사람·그만둔 선원처럼 흐리게 */
  muted?: boolean
}

/** 승선원 한 명 — 이니셜 원 + 이름 + 직책·국적 */
export default function CrewCard({ member, onRemove, tag, action, muted }: Props) {
  // 여권번호로 등록한 사람은 출생 연도를 알 수 없어 '여권 등록'으로 표시
  const birthYear = member.idType === '여권번호' ? null : birthYearFromId(member.idNumber)
  return (
    <li className={`crew-row${muted ? ' is-muted' : ''}`}>
      <span className="crew-avatar" aria-hidden="true">
        {member.name.charAt(0)}
      </span>
      <div className="crew-info">
        <strong>
          {member.name}
          {tag && <span className={`crew-tag tag-${tag.tone}`}>{tag.label}</span>}
        </strong>
        <span>
          {member.role} · {member.nationality}
          {birthYear && ` · ${birthYear}년생`}
          {member.idType === '여권번호' && ' · 여권 등록'}
        </span>
      </div>
      {action}
      {onRemove && (
        <button type="button" className="icon-btn" aria-label={`${member.name} 삭제`} onClick={onRemove}>
          <Icon name="close" size={20} />
        </button>
      )}
    </li>
  )
}

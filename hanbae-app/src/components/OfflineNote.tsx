import Icon from './Icon'
import type { HoldReason } from '../app/types'

const TEXT: Record<HoldReason, string> = {
  signal: '지금은 전파가 없어요. 휴대폰에 보관해 두었다가 전파가 잡히면 자동으로 보내요.',
  sea: '출항 중에는 변동 신고를 받지 않아요(해양경찰청 기준). 휴대폰에 보관해 두었다가 입항하면 자동으로 보내요.',
}

/** 제출 버튼 위 안내 — 지금 보낼 수 없는 신고는 휴대폰에 보관했다가 자동으로 보냄 */
export default function OfflineNote({ reason }: { reason: HoldReason }) {
  return (
    <p className="offline-note" role="note">
      <Icon name={reason === 'sea' ? 'ship' : 'nosignal'} size={18} />
      <span>{TEXT[reason]}</span>
    </p>
  )
}

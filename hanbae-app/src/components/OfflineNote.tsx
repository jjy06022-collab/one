import Icon from './Icon'

/** 제출 버튼 위 안내 — 전파가 없을 때 신고는 휴대폰에 보관했다가 자동으로 보냄 */
export default function OfflineNote() {
  return (
    <p className="offline-note" role="note">
      <Icon name="nosignal" size={18} />
      <span>
        지금은 전파가 없어요. 휴대폰에 보관해 두었다가 입항해서 전파가 잡히면 자동으로 보내요.
      </span>
    </p>
  )
}

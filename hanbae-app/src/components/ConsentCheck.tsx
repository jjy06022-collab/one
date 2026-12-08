/**
 * 선원 개인정보 동의 확인 — 선장이 선원의 주민등록번호·연락처를 대신 입력하므로,
 * 신고 전에 선원에게 알리고 동의를 받았는지 확인 (공공 서비스로 제안할 때 필요한 절차)
 */
export default function ConsentCheck({
  count,
  checked,
  onChange,
}: {
  count: number
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="checkbox consent">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        승선원 {count}명에게 개인정보(등록번호·연락처·주소)를 해경 신고에 쓴다고 알리고 동의를 받았어요
        <small>승선원 신고와 사고 때 구조에만 쓰여요.</small>
      </span>
    </label>
  )
}

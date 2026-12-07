export const digitsOnly = (value: string) => value.replace(/\D/g, '')

/** 010-1234-5678 형식으로 입력값 정리 */
export function formatPhone(value: string) {
  const d = digitsOnly(value).slice(0, 11)
  if (d.length < 4) return d
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`
  return `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`
}

/** 주민(외국인)·법인등록번호 13자리 → 680412-1234567 (입력하는 동안 하이픈을 자동으로 넣음) */
export function formatIdNumber(value: string) {
  const d = digitsOnly(value).slice(0, 13)
  return d.length <= 6 ? d : `${d.slice(0, 6)}-${d.slice(6)}`
}

/** 뒷자리 첫 숫자로 출생 연도 계산 — 1·2·5·6: 1900년대, 3·4·7·8: 2000년대 (5~8은 외국인) */
export function birthYearFromId(id: string) {
  const d = digitsOnly(id)
  if (d.length < 7) return null
  const code = d[6]
  const century = '1256'.includes(code) ? 1900 : '3478'.includes(code) ? 2000 : null
  return century === null ? null : century + Number(d.slice(0, 2))
}

/** 사람의 주민·외국인등록번호 — 13자리, 앞 6자리가 실제 생년월일, 오늘 이전 */
export function isValidPersonId(id: string) {
  const d = digitsOnly(id)
  const y = birthYearFromId(d)
  if (d.length !== 13 || y === null) return false
  const [mo, day] = [Number(d.slice(2, 4)), Number(d.slice(4, 6))]
  const date = new Date(y, mo - 1, day)
  const real = date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === day
  return real && date.getTime() <= Date.now()
}

/** 여권번호 — 영문 대문자·숫자만, 최대 12자 */
export const formatPassport = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)

/** 나라마다 형식이 달라 6~12자 영문·숫자이고 숫자가 들어 있는지만 확인 */
export const isValidPassport = (value: string) => /^[A-Z0-9]{6,12}$/.test(value) && /\d/.test(value)

/** 여권번호 마스킹 — 앞 2자리와 끝 2자리만 */
export const maskPassport = (value: string) =>
  value.length < 6 ? value : `${value.slice(0, 2)}${'*'.repeat(value.length - 4)}${value.slice(-2)}`

/** 680412-1****** 형식 마스킹 — 화면에는 뒷자리 첫 숫자까지만 */
export function maskIdNumber(id: string) {
  const d = digitsOnly(id)
  return d.length < 7 ? id : `${d.slice(0, 6)}-${d[6]}******`
}

/** 같은 사람인지 — 등록번호(하이픈·대소문자 무시)로 비교 */
export const sameId = (a: string, b: string) =>
  a.replace(/[^0-9A-Za-z]/g, '').toUpperCase() === b.replace(/[^0-9A-Za-z]/g, '').toUpperCase()

/**
 * 해양경찰청 승선원변동신고 시스템과 같은 명부 검사 — 선장은 정확히 1명, 최대승선인원 이하
 * 통과하면 null, 아니면 안내 문구
 */
export function checkCrewList(list: { role: string }[], maxCrew?: number) {
  const captains = list.filter((m) => m.role === '선장').length
  if (captains === 0) return '선장을 명부에 1명 넣어 주세요.'
  if (captains > 1) return '선장은 1명만 넣을 수 있어요.'
  if (maxCrew && list.length > maxCrew) return `최대승선인원(${maxCrew}명)을 넘었어요.`
  return null
}

/** 010-****-5678 형식 마스킹 */
export function maskPhone(phone: string) {
  const d = digitsOnly(phone)
  return d.length < 8 ? phone : `${d.slice(0, 3)}-****-${d.slice(-4)}`
}

export const digitsOnly = (value: string) => value.replace(/\D/g, '')

/** 010-1234-5678 형식으로 입력값 정리 */
export function formatPhone(value: string) {
  const d = digitsOnly(value).slice(0, 11)
  if (d.length < 4) return d
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`
  return `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`
}

/** 생년월일 숫자 8자리 → 1968.04.12 (입력하는 동안 점을 자동으로 넣음) */
export function formatBirth(value: string) {
  const d = digitsOnly(value).slice(0, 8)
  if (d.length <= 4) return d
  if (d.length <= 6) return `${d.slice(0, 4)}.${d.slice(4)}`
  return `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6)}`
}

/** 실제 있는 날짜이고 1920년 이후·오늘 이전인지 */
export function isValidBirth(value: string) {
  const m = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(value)
  if (!m) return false
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const date = new Date(y, mo - 1, d)
  const real = date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d
  return real && y >= 1920 && date.getTime() <= Date.now()
}

/** 010-****-5678 형식 마스킹 */
export function maskPhone(phone: string) {
  const d = digitsOnly(phone)
  return d.length < 8 ? phone : `${d.slice(0, 3)}-****-${d.slice(-4)}`
}

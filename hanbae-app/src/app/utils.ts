export const digitsOnly = (value: string) => value.replace(/\D/g, '')

/** 010-1234-5678 형식으로 입력값 정리 */
export function formatPhone(value: string) {
  const d = digitsOnly(value).slice(0, 11)
  if (d.length < 4) return d
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`
  return `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`
}

/** 010-****-5678 형식 마스킹 */
export function maskPhone(phone: string) {
  const d = digitsOnly(phone)
  return d.length < 8 ? phone : `${d.slice(0, 3)}-****-${d.slice(-4)}`
}

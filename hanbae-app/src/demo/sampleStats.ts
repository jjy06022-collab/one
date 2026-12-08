import type { DisembarkReason } from '../app/types'

/**
 * 기관용 데이터 패널의 가상 예시 — 시범 운영 6개월, 어선 120척을 가정한 집계 (실제 통계 아님).
 * 목업에서 신고하면 그 값이 이 위에 더해져서 "앱을 쓰면 데이터가 이렇게 쌓인다"를 보여 줌.
 */
export const SAMPLE_STATS = {
  vessels: 120,
  months: 6,
  /** 접수된 신고 수 */
  reports: 1632,
  /** 하선 사유별 인원 */
  reasons: { '계약 만료': 186, '휴가·귀향': 121, '부상·질병': 24, '연락 두절': 43, 기타: 18 } satisfies Record<
    DisembarkReason,
    number
  >,
  /** 지금 승선 중인 선원 국적 */
  aboard: { 한국: 412, 베트남: 168, 인도네시아: 131, 필리핀: 37, 미얀마: 29, 스리랑카: 11, 중국: 6, 기타: 4 } as Record<
    string,
    number
  >,
  /** 휴대폰에 보관했다가 보낸 신고까지 걸린 시간 */
  delays: [1420, 96, 58, 41, 17],
  /** 보관했다가 보낸 신고 212건의 지연 시간 합 (분) */
  delayedMinutes: 18780,
  /** 출항 전 승선 확인 — 명부와 일치 / 불일치 발견(변동 신고로 고친 뒤 출항) */
  checks: { matched: 2766, mismatched: 74 },
}

/** 지연 구간 — SAMPLE_STATS.delays와 같은 순서 */
export const DELAY_BUCKETS = ['바로 접수', '10분 이내', '10분~1시간', '1~6시간', '6시간 이상'] as const

export function delayBucket(minutes: number) {
  if (minutes < 10) return 1
  if (minutes < 60) return 2
  if (minutes < 360) return 3
  return 4
}

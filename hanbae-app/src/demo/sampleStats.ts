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
  /** 출항 전 승선 확인 — 명부와 일치 / 불일치 발견(변동 신고로 고친 뒤 출항) */
  checks: { matched: 2766, mismatched: 74 },
}

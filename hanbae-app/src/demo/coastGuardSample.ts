/**
 * 해경 상황실 패널의 다른 어선들 — 모두 가상 예시 (이름·번호는 형식만 맞춘 가짜 값)
 * 목업 어선(제주 ○○호)만 위 목업에서 한 신고·출항이 바로 반영됨
 */
export interface SampleRosterRow {
  role: string
  name: string
  nationality: string
  birthYear: number | null
  phone: string
}

export interface SampleVessel {
  id: string
  name: string
  number: string
  port: string
  fishery: string
  /** 출항 시각 — 없으면 정박 중 */
  since?: string
  /** 출항 전 승선 확인을 한 시각 — 없으면 확인 기록 없음 (신고 명부만 있음) */
  checkedAt?: string
  roster: SampleRosterRow[]
}

export const SAMPLE_VESSELS: SampleVessel[] = [
  {
    id: 's1',
    name: '제주 △△호',
    number: 'JJB-2019-114',
    port: '한림항',
    fishery: '연안자망어업',
    since: '05:40',
    checkedAt: '05:32',
    roster: [
      { role: '선장', name: '이○○', nationality: '한국', birthYear: 1965, phone: '010-4821-0000' },
      { role: '기관장', name: '고○○', nationality: '한국', birthYear: 1970, phone: '010-5512-0000' },
      { role: '갑판장', name: '부○○', nationality: '한국', birthYear: 1978, phone: '010-7734-0000' },
      { role: '갑판원', name: '쩐 ○○', nationality: '베트남', birthYear: 1996, phone: '010-2290-0000' },
      { role: '갑판원', name: '아궁 ○○', nationality: '인도네시아', birthYear: 1998, phone: '010-6643-0000' },
      { role: '갑판원', name: '아웅 ○○', nationality: '미얀마', birthYear: 2000, phone: '010-3381-0000' },
    ],
  },
  {
    id: 's2',
    name: '서귀포 □□호',
    number: 'SGP-2021-037',
    port: '서귀포항',
    fishery: '연안복합어업',
    since: '06:15',
    roster: [
      { role: '선장', name: '강○○', nationality: '한국', birthYear: 1962, phone: '010-9012-0000' },
      { role: '기관장', name: '문○○', nationality: '한국', birthYear: 1968, phone: '010-4478-0000' },
      { role: '갑판원', name: '바야르 ○○', nationality: '몽골', birthYear: 1993, phone: '010-8865-0000' },
      { role: '갑판원', name: '레 ○○', nationality: '베트남', birthYear: 1999, phone: '010-1107-0000' },
    ],
  },
  {
    id: 's3',
    name: '모슬포 ◇◇호',
    number: 'MSP-2018-082',
    port: '모슬포항',
    fishery: '연안통발어업',
    roster: [
      { role: '선장', name: '양○○', nationality: '한국', birthYear: 1959, phone: '010-2256-0000' },
      { role: '갑판원', name: '오○○', nationality: '한국', birthYear: 1974, phone: '010-6690-0000' },
      { role: '갑판원', name: '산토스 ○○', nationality: '필리핀', birthYear: 1991, phone: '010-3349-0000' },
    ],
  },
]

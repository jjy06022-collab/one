import type { CrewMember, Notice, Report, ScreenId, TabId, Vessel } from './types'

export const SERVICE_NAME = '한배'
export const SLOGAN = '승선원 신고, 한 곳에서.'

/** 앱 아이콘 (둥근 사각형·투명 모서리 PNG) */
export const APP_ICON = '/hanbae_app_icon.png'

export const INITIAL_VESSEL: Vessel = {
  name: '제주 ○○호',
  number: 'JJB-2024-001',
  port: '제주항',
  tonnage: '9.77t',
  fishery: '연안복합어업',
  avgFishingDays: 1,
  reportStatus: '정상',
}

export const INITIAL_CREW: CrewMember[] = [
  { id: 'c1', name: '김○○', role: '선장', nationality: '한국', birthDate: '1968.04.12', phone: '010-1234-5678', aboard: true },
  { id: 'c2', name: '박○○', role: '기관장', nationality: '한국', birthDate: '1972.09.03', phone: '010-2345-6789', aboard: true },
  { id: 'c3', name: '응우옌 ○○', role: '갑판원', nationality: '베트남', birthDate: '1994.01.25', phone: '010-3456-7890', aboard: true },
]

/** 플로우 패널에서 신고 중간 단계로 바로 갈 때 채우는 예시 신고인 */
export const SAMPLE_CAPTAIN = {
  name: '김○○',
  phone: '010-1234-5678',
  birthDate: '1968.04.12',
  address: '제주특별자치도 제주시 ○○로 12',
} as const

/** 조업 업종 — 수산업법의 연안어업 종류 + 구획어업 */
export const FISHERY_TYPES = [
  '연안복합어업',
  '연안자망어업',
  '연안통발어업',
  '연안들망어업',
  '연안선망어업',
  '연안선인망어업',
  '연안조망어업',
  '연안개량안강망어업',
  '구획어업',
  '기타',
] as const

export const INITIAL_REPORTS: Report[] = [
  { id: 'r1', type: 'initial', date: '2026.12.01', summary: '승선원 3명 최초 등록', status: '처리 완료', receiptNo: 'HB-20261201-0001' },
]

export const INITIAL_NOTICES: Notice[] = [
  {
    id: 'n1',
    title: '최초 승선원 등록이 처리됐어요',
    body: '접수번호 HB-20261201-0001 · 승선원 3명',
    date: '2026.12.01',
    read: true,
  },
]

export const CREW_ROLES = ['선장', '기관장', '갑판장', '갑판원', '기관원', '조리원'] as const

export const NATIONALITIES = ['한국', '베트남', '인도네시아', '필리핀', '미얀마', '스리랑카', '중국', '기타'] as const

export const REPORT_TYPE_LABEL = { initial: '최초 등록', change: '변동 신고' } as const

/** 완료·알림 문구 (조사까지 맞춘 전체 이름) */
export const REPORT_TITLE = { initial: '최초 승선원 등록이', change: '승선원 변동 신고가' } as const

export const TABS: { id: TabId; label: string }[] = [
  { id: 'home', label: '홈' },
  { id: 'crew', label: '승선원' },
  { id: 'history', label: '신고 이력' },
  { id: 'notifications', label: '알림' },
]

/** 하단 내비게이션을 표시하는 화면 */
export const TAB_SCREENS: readonly ScreenId[] = ['home', 'crew', 'history', 'notifications']

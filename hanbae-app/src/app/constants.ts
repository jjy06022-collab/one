import type { CrewMember, DisembarkReason, Notice, Report, ScreenId, TabId, Vessel } from './types'

export const SERVICE_NAME = '한배'
export const SLOGAN = '승선원 신고, 한 곳에서.'

/** 앱 아이콘 (둥근 사각형·투명 모서리 PNG) */
export const APP_ICON = `${import.meta.env.BASE_URL}hanbae_app_icon.png`

export const INITIAL_VESSEL: Vessel = {
  name: '제주 ○○호',
  number: 'JJB-2024-001',
  port: '제주항',
  tonnage: '9.77t',
  fishery: '연안복합어업',
  radio: 'VHF-DSC, V-Pass',
  avgFishingDays: 1,
  maxCrew: 8,
  owner: null,
  reportStatus: '정상',
}

/** 예시 데이터의 등록번호는 형식만 맞춘 가짜 번호 */
const SAMPLE_ADDRESS = '제주특별자치도 제주시 ○○로 12'

export const INITIAL_CREW: CrewMember[] = [
  { id: 'c1', name: '김○○', role: '선장', nationality: '한국', idType: '주민등록번호', idNumber: '680412-1000000', address: SAMPLE_ADDRESS, phone: '010-1234-5678', licenseNo: '소형선박조종사 제○○호', aboard: false },
  { id: 'c2', name: '박○○', role: '기관장', nationality: '한국', idType: '주민등록번호', idNumber: '720903-1000000', address: '제주특별자치도 제주시 한림읍 ○○길 3', phone: '010-2345-6789', aboard: false },
  { id: 'c3', name: '응우옌 ○○', role: '갑판원', nationality: '베트남', idType: '외국인등록번호', idNumber: '940125-5000000', address: '제주특별자치도 제주시 한림읍 ○○길 8', phone: '010-3456-7890', aboard: false },
  { id: 'c4', name: '최○○', role: '갑판장', nationality: '한국', idType: '주민등록번호', idNumber: '790617-1000000', address: '제주특별자치도 제주시 애월읍 ○○길 21', phone: '010-4567-8901', aboard: false },
  { id: 'c5', name: '수디르 ○○', role: '갑판원', nationality: '인도네시아', idType: '외국인등록번호', idNumber: '970830-5000000', address: '제주특별자치도 제주시 한림읍 ○○길 8', phone: '010-5678-9012', aboard: false },
]

/** 플로우 패널에서 신고 중간 단계로 바로 갈 때 채우는 예시 선장 */
export const SAMPLE_CAPTAIN = {
  name: '김○○',
  phone: '010-1234-5678',
  idNumber: '680412-1000000',
  address: SAMPLE_ADDRESS,
} as const

/** 허가업종(면허업종) — 수산업법의 연안어업 종류 + 구획어업 */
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
  { id: 'r1', type: 'initial', date: '2026.12.01', summary: '선원 5명 최초 등록', status: '처리 완료', receiptNo: 'HB-20261201-0001' },
]

export const INITIAL_NOTICES: Notice[] = [
  {
    id: 'n1',
    title: '최초 승선원 등록이 처리됐어요',
    body: '접수번호 HB-20261201-0001 · 선원 5명',
    date: '2026.12.01',
    read: true,
  },
]

/** 선장 면허 종류 — 「선박직원법」 해기사 면허 중 항해 계열 + 소형선박조종사 */
export const LICENSE_TYPES = [
  '소형선박조종사',
  '6급 항해사',
  '5급 항해사',
  '4급 항해사',
  '3급 항해사',
  '2급 항해사',
  '1급 항해사',
] as const

export const CREW_ROLES = ['선장', '기관장', '갑판장', '갑판원', '기관원', '조리원'] as const

export const NATIONALITIES = ['한국', '베트남', '인도네시아', '필리핀', '미얀마', '스리랑카', '중국', '기타'] as const

/** 하선 사유 — 계약 만료·귀국은 정상 교체, 연락 두절은 이탈 의심 */
export const DISEMBARK_REASONS: readonly DisembarkReason[] = ['계약 만료', '귀향·귀국', '부상·질병', '연락 두절', '기타']

export const REPORT_TYPE_LABEL = { initial: '최초 등록', boarding: '오늘 승선 신고', change: '명단 변경' } as const

/** 완료·알림 문구 (조사까지 맞춘 전체 이름) */
/** 처리 상태 배지 색 — 접수 완료/처리 중(파랑) · 처리 완료(초록) */
export const STATUS_TONE: Record<Report['status'], string> = {
  '접수 완료': '',
  '처리 중': '',
  '처리 완료': ' is-done',
}

export const REPORT_TITLE = { initial: '최초 승선원 등록이', boarding: '오늘 승선 신고가', change: '선원 명단 변경이' } as const

export const TABS: { id: TabId; label: string }[] = [
  { id: 'home', label: '홈' },
  { id: 'crew', label: '승선원' },
  { id: 'history', label: '신고 이력' },
  { id: 'notifications', label: '알림' },
]

/** 하단 내비게이션을 표시하는 화면 */
export const TAB_SCREENS: readonly ScreenId[] = ['home', 'crew', 'history', 'notifications']

import type { SkyPhase } from './sky'

export type ScreenId =
  | 'splash'
  | 'login'
  | 'signup'
  | 'home'
  | 'initialRegistration'
  | 'complete'
  | 'crewChange'
  | 'crew'
  | 'history'
  | 'notifications'

export type TabId = 'home' | 'crew' | 'history' | 'notifications'

export interface Captain {
  name: string
  phone: string
}

export interface Vessel {
  name: string
  number: string
  port: string
  tonnage: string
  reportStatus: '정상' | '확인 필요'
}

export interface CrewMember {
  id: string
  name: string
  role: string
  nationality: string
  phone?: string
  aboard: boolean
}

/** 승선원 입력값 (id·승선 여부 제외) */
export type CrewInput = Pick<CrewMember, 'name' | 'role' | 'nationality'>

export type ReportType = 'initial' | 'change'

export interface Report {
  id: string
  type: ReportType
  date: string
  summary: string
  status: '접수 완료' | '처리 중' | '처리 완료'
  receiptNo: string
}

/** 변동 신고 내용 — 하선·재승선할 기존 승선원 id와 새로 승선하는 사람 */
export interface CrewChange {
  disembark: string[]
  reboard: string[]
  added: CrewInput[]
}

export interface Notice {
  id: string
  title: string
  body: string
  date: string
  read: boolean
}

/** 방금 제출한 신고 — 완료 화면에서 사용 */
export interface Submission {
  type: ReportType
  receiptNo: string
  vesselName: string
  crewCount: number
  status: Report['status']
}

export interface Toast {
  id: number
  message: string
  tone: 'success' | 'error'
}

export interface AppState {
  screen: ScreenId
  captain: Captain | null
  vessel: Vessel
  crew: CrewMember[]
  reports: Report[]
  lastSubmission: Submission | null
  notices: Notice[]
  /** 신고 진행 단계 — 최초 등록(0: 어선 정보, 1: 승선원 등록, 2: 확인), 변동 신고(0: 변동 선택, 1: 확인) */
  regStep: number
  /** 사용자 플로우 패널에서 화면으로 바로 이동할 때 사용. sky: 하늘 미리보기 ('auto'면 실제 시각) */
  demo: { key: number; prefill: boolean; sky: SkyPhase | 'auto' }
  toast: Toast | null
}

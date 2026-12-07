export type ScreenId =
  | 'splash'
  | 'login'
  | 'signup'
  | 'home'
  | 'initialRegistration'
  | 'complete'
  // 아래 화면은 다음 단계에서 구현 (현재는 준비 중 화면)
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
  toast: Toast | null
}

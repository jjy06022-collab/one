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

/**
 * 신고 항목 근거: 「어선안전조업 및 어선원의 안전·보건 증진 등에 관한 법률 시행규칙」
 * 제3조(어선출입항신고서의 기재사항) — 신고인 인적사항, 승선원 명부, 어선의 제원, 평균조업일수 등.
 * 승선원 명부·신고인 인적사항의 세부 칸은 별지 제1호서식 원본 확인 전 잠정 항목.
 */

/** 선장 = 신고인 */
export interface Captain {
  name: string
  phone: string
  /** YYYY.MM.DD */
  birthDate?: string
  address?: string
}

/** 어선의 제원 */
export interface Vessel {
  name: string
  number: string
  port: string
  tonnage: string
  /** 조업 업종 */
  fishery?: string
  /** 평균조업일수 (일) */
  avgFishingDays?: number
  reportStatus: '정상' | '확인 필요'
}

/** 승선원 명부 한 줄 */
export interface CrewMember {
  id: string
  name: string
  role: string
  nationality: string
  /** YYYY.MM.DD */
  birthDate: string
  phone?: string
  aboard: boolean
}

/** 승선원 입력값 (id·승선 여부 제외) */
export type CrewInput = Pick<CrewMember, 'name' | 'role' | 'nationality' | 'birthDate' | 'phone'>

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
  /** 신고 진행 단계 — 최초 등록(0: 신고인, 1: 어선 제원, 2: 승선원 명부, 3: 확인), 변동 신고(0: 변동 선택, 1: 확인) */
  regStep: number
  /** 사용자 플로우 패널에서 화면으로 바로 이동할 때 사용. sky: 하늘 미리보기 ('auto'면 실제 시각) */
  demo: { key: number; prefill: boolean; sky: SkyPhase | 'auto' }
  toast: Toast | null
}

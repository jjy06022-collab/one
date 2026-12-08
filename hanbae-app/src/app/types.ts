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
  | 'departureCheck'

export type TabId = 'home' | 'crew' | 'history' | 'notifications'

/**
 * 신고 항목 근거: 「어선안전조업 및 어선원의 안전·보건 증진 등에 관한 법률 시행규칙」
 * [별지 제1호서식] 어선출입항신고(확인)서, 승선원 명부 (해양수산부령 제802호, 2026. 7. 1. 시행)
 * - 앞쪽: 어선 소유자 · 선장 (성명, 주민등록번호, 주소, 연락처), 어선의 제원, 평균조업일수
 * - 뒤쪽 승선원 명부: 직책, 성명, 주민등록번호, 연락처, 주소, 면허 및 수첩 번호
 * 주민등록번호는 서버 연동 전이라 앱 메모리에만 두고, 화면에는 마스킹해서 보여 줌.
 */

/** 선장 (로그인한 사용자) */
export interface Captain {
  name: string
  phone: string
  /** 주민등록번호 680412-1234567 (가입 직후에는 본인 확인 때 받은 앞 7자리만) */
  idNumber?: string
  address?: string
  /** 선장 자격 — 가입 때 입력한 해기사 면허 */
  license?: CaptainLicense
}

/** 해기사(소형선박조종사 포함) 면허 — 면허증 사진은 서버 연동 전이라 기기 밖으로 보내지 않음 */
export interface CaptainLicense {
  type: string
  number: string
  /** 면허증 사진 첨부 여부 (실제 면허 자료 대조는 서버 연동 후) */
  photoAttached: boolean
}

/** 어선 소유자 — 개인이면 주민등록번호, 법인이면 법인 명칭·법인등록번호 */
export interface Owner {
  name: string
  idNumber: string
  address: string
  phone: string
}

/** 어선의 제원 */
export interface Vessel {
  name: string
  number: string
  /** 선적항 */
  port: string
  tonnage: string
  /** 허가업종(면허업종) */
  fishery?: string
  /** 무선설비 */
  radio?: string
  /** 평균조업일수 (일) */
  avgFishingDays?: number
  /** 최대승선인원 — 어선원부(관청 자료)에 있는 값. 해경 신고 시스템이 초과 여부를 검사함 */
  maxCrew?: number
  /** 어선 소유자 — null이면 선장과 같음 */
  owner?: Owner | null
  reportStatus: '정상' | '확인 필요'
}

export type IdType = '주민등록번호' | '외국인등록번호' | '여권번호'

/** 승선원 명부 한 줄 */
export interface CrewMember {
  id: string
  name: string
  role: string
  /** 서식에는 없는 칸 — 주민등록번호/외국인등록번호 구분과 명단 표시에 사용 */
  nationality: string
  /** 명부의 주민등록번호 칸에 적는 번호 종류 — 외국인등록증을 받기 전이면 여권번호 */
  idType: IdType
  /** 680412-1234567 (여권번호면 영문·숫자 그대로) */
  idNumber: string
  address: string
  phone?: string
  /** 면허 및 수첩 번호 (해기사 면허·선원수첩) */
  licenseNo?: string
  aboard: boolean
}

/** 승선원 입력값 (id·승선 여부 제외) */
export type CrewInput = Omit<CrewMember, 'id' | 'aboard'>

export type ReportType = 'initial' | 'change'

/** 하선 사유 */
export type DisembarkReason = '계약 만료' | '휴가·귀향' | '부상·질병' | '연락 두절' | '기타'

/** 하선 기록 — 이름·주민등록번호 없이 통계에 쓸 값만 (가명 처리된 형태) */
export interface DisembarkRecord {
  date: string
  reason: DisembarkReason
  nationality: string
  role: string
  fishery?: string
  port: string
}

export interface Report {
  id: string
  type: ReportType
  date: string
  summary: string
  /** 전송 대기: 전파가 없어 휴대폰에 보관 중 — 전파가 잡히면 자동으로 보내고 접수번호를 받음 */
  status: '전송 대기' | '접수 완료' | '처리 중' | '처리 완료'
  /** 전송 대기 중에는 빈 문자열 */
  receiptNo: string
  /** 보관한 시각 (ms) — 전송 때 얼마나 늦게 들어갔는지 계산 (통신 불가 구간 데이터) */
  queuedAt?: number
  /** 실제로 보낸 시각 (ms) */
  sentAt?: number
  /** 전송 대기인 이유 */
  holdReason?: HoldReason
}

/** 신고를 바로 못 보내는 이유 — signal: 전파 없음, sea: 출항 중(변동 신고는 입항 뒤에만 받음) */
export type HoldReason = 'signal' | 'sea'

/** 출항·입항 상태 */
export interface Voyage {
  status: 'port' | 'sea'
  /** 출항 시각 HH:MM */
  since?: string
  /** 출항 전 확인한 인원 */
  crewCount?: number
}

/** 출항 전 승선 확인 기록 — 명부(신고한 인원)와 실제 인원이 같았는지 */
export interface DepartureCheck {
  date: string
  roster: number
  /** 명부 중 실제로 탄 인원 */
  confirmed: number
  /** 명부에 없는 사람이 탔는지 */
  extra: boolean
  matched: boolean
}

/**
 * 변동 신고 내용 — 해양경찰청 인터넷 승선원변동신고(coss.kcg.go.kr)와 같은 범위:
 * 하선(삭제)·재승선할 기존 승선원 id, 새로 타는 사람, 업종·평균조업일수 변경(바뀔 때만)
 */
export interface CrewChange {
  disembark: string[]
  /** 하선 사유 (승선원 id → 사유) — 해경 서식에는 없는 칸. 이 앱이 새로 쌓는 데이터 */
  reasons: Record<string, DisembarkReason>
  reboard: string[]
  added: CrewInput[]
  fishery?: string
  avgFishingDays?: number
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
  holdReason?: HoldReason
}

export interface Toast {
  id: number
  message: string
  tone: 'success' | 'error'
}

/** 통신 상태 미리보기 — auto: 기기의 실제 연결 상태, off: 먼바다처럼 전파 없음 */
export type SignalPreview = 'auto' | 'off'

export interface AppState {
  screen: ScreenId
  captain: Captain | null
  vessel: Vessel
  crew: CrewMember[]
  reports: Report[]
  lastSubmission: Submission | null
  notices: Notice[]
  /** 하선 기록 — 기관용 데이터 패널에서 집계 */
  disembarks: DisembarkRecord[]
  /** 출항·입항 상태 */
  voyage: Voyage
  /** 출항 전 승선 확인 기록 */
  checks: DepartureCheck[]
  /** 출항 전 확인에서 안 탄 사람 — 변동 신고 화면에서 하선으로 미리 표시 */
  changeDraft: string[]
  /** 신고 진행 단계 — 최초 등록(0: 선장·소유자, 1: 어선 제원, 2: 승선원 명부, 3: 확인), 변동 신고(0: 변동 선택, 1: 확인) */
  regStep: number
  /** 사용자 플로우 패널에서 화면으로 바로 이동할 때 사용. sky: 하늘 미리보기 ('auto'면 실제 시각) */
  demo: { key: number; prefill: boolean; sky: SkyPhase | 'auto'; signal: SignalPreview }
  toast: Toast | null
}

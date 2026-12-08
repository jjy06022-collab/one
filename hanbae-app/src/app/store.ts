import { useCallback, useEffect, useReducer, useSyncExternalStore } from 'react'
import { INITIAL_CREW, INITIAL_NOTICES, INITIAL_REPORTS, INITIAL_VESSEL, REPORT_TITLE } from './constants'
import type {
  AppState,
  Captain,
  CrewChange,
  CrewInput,
  CrewMember,
  HoldReason,
  Report,
  ScreenId,
  SignalPreview,
  Toast,
  Vessel,
} from './types'

type Action =
  | { type: 'navigate'; screen: ScreenId }
  | { type: 'login'; captain: Captain; vessel?: Pick<Vessel, 'name' | 'number'> }
  | { type: 'submitInitialRegistration'; vessel: Vessel; crew: CrewInput[]; reporter: Captain; date: Date; hold: HoldReason | null }
  | { type: 'submitCrewChange'; change: CrewChange; date: Date; hold: HoldReason | null }
  | { type: 'sendOutbox'; date: Date; port: boolean }
  | { type: 'depart'; crewCount: number; date: Date }
  | { type: 'arrive' }
  | { type: 'fixMismatch'; roster: number; missing: string[]; extra: boolean; date: Date }
  | { type: 'setSignalPreview'; signal: SignalPreview }
  | { type: 'setRegStep'; step: number }
  | { type: 'jump'; screen: ScreenId; regStep: number }
  | { type: 'setSkyPreview'; sky: AppState['demo']['sky'] }
  | { type: 'readAllNotices' }
  | { type: 'showToast'; toast: Toast }
  | { type: 'hideToast'; id: number }

const initialState: AppState = {
  screen: 'splash',
  captain: null,
  vessel: INITIAL_VESSEL,
  crew: INITIAL_CREW,
  reports: INITIAL_REPORTS,
  notices: INITIAL_NOTICES,
  disembarks: [],
  voyage: { status: 'port' },
  checks: [],
  changeDraft: [],
  lastSubmission: null,
  regStep: 0,
  demo: { key: 0, prefill: false, sky: 'auto', signal: 'auto' },
  toast: null,
}

/** 플로우 패널에서 완료 화면으로 바로 갈 때 보여줄 예시 접수 */
const SAMPLE_SUBMISSION = {
  type: 'initial',
  receiptNo: 'HB-20261207-0002',
  vesselName: INITIAL_VESSEL.name,
  crewCount: INITIAL_CREW.length,
  status: '접수 완료',
} as const

/** 단계가 있는 신고 화면 — 들어올 때 1단계부터 */
const STEP_SCREENS: readonly ScreenId[] = ['initialRegistration', 'crewChange']

const pad = (n: number) => String(n).padStart(2, '0')
const formatDate = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
/** 접수번호 예: HB-20261207-0002 (서버 연동 전 임시 규칙) */
const receiptNo = (d: Date, seq: number) =>
  `HB-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${String(seq).padStart(4, '0')}`

const newCrew = (list: CrewInput[]): CrewMember[] =>
  list.map((c, i) => ({ ...c, id: `c${Date.now()}-${i}`, aboard: true }))

/** 변동 신고 요약 문구 — 예: 승선 1명 · 하선 1명 · 업종 변경 */
export function describeChange(change: CrewChange) {
  const boarding = change.added.length + change.reboard.length
  const parts: string[] = []
  if (boarding) parts.push(`승선 ${boarding}명`)
  if (change.disembark.length) parts.push(`하선 ${change.disembark.length}명`)
  if (change.fishery) parts.push('업종 변경')
  if (change.avgFishingDays) parts.push('평균조업일수 변경')
  return parts.join(' · ')
}

const sentCount = (reports: Report[]) => reports.filter((r) => r.status !== '전송 대기').length

/** 접수 알림 — 보관했다가 늦게 보낸 신고는 얼마나 늦었는지도 적음 */
function receiptNotice(state: AppState, r: Report, date: Date, offset = 0) {
  const lateMin = r.queuedAt ? Math.round((date.getTime() - r.queuedAt) / 60000) : 0
  return {
    id: `n${state.notices.length + 1 + offset}`,
    title: `${REPORT_TITLE[r.type]} 접수됐어요`,
    body: `접수번호 ${r.receiptNo} · ${r.summary}${r.queuedAt ? ` · 휴대폰에 보관했다가 ${lateMin < 1 ? '바로' : `${lateMin}분 뒤`} 전송` : ''}`,
    date: formatDate(date),
    read: false,
  }
}

/**
 * 신고 제출 공통 처리 — 이력·알림·완료 화면 정보
 * 지금 보낼 수 없으면(hold: 전파 없음·출항 중) 명부는 앱에 바로 반영하고, 신고는 '전송 대기'로 보관 → sendOutbox
 */
function addReport(
  state: AppState,
  type: Report['type'],
  summary: string,
  date: Date,
  next: Pick<AppState, 'vessel' | 'crew'>,
  hold: HoldReason | null,
): AppState {
  const online = hold === null
  const id = `r${state.reports.length + 1}`
  const report: Report = online
    ? { id, type, date: formatDate(date), summary, status: '접수 완료', receiptNo: receiptNo(date, sentCount(state.reports) + 1) }
    : { id, type, date: formatDate(date), summary, status: '전송 대기', receiptNo: '', queuedAt: date.getTime(), holdReason: hold }
  return {
    ...state,
    ...next,
    reports: [report, ...state.reports],
    notices: online ? [receiptNotice(state, report, date), ...state.notices] : state.notices,
    lastSubmission: {
      type,
      receiptNo: report.receiptNo,
      vesselName: next.vessel.name,
      crewCount: next.crew.filter((m) => m.aboard).length,
      status: report.status,
      holdReason: report.holdReason,
    },
    screen: 'complete',
  }
}

/** 보관한 신고 중 지금 보낼 수 있는 것 — 변동 신고는 입항해 있어야 함 */
export const isSendable = (r: Report, port: boolean) => r.status === '전송 대기' && (r.type === 'initial' || port)

/** 보관한 신고를 오래된 것부터 보내고 접수번호를 받음 */
function sendOutbox(state: AppState, date: Date, port: boolean): AppState {
  const waiting = state.reports.filter((r) => isSendable(r, port)).reverse()
  if (!waiting.length) return state
  let seq = sentCount(state.reports)
  const sent = new Map(
    waiting.map((r) => [
      r.id,
      { ...r, status: '접수 완료' as const, receiptNo: receiptNo(date, ++seq), sentAt: date.getTime(), holdReason: undefined },
    ]),
  )
  const notices = [...sent.values()].map((r, i) => receiptNotice(state, r, date, i)).reverse()
  const last = state.lastSubmission
  const lastSent = last?.status === '전송 대기' ? [...sent.values()].find((r) => r.type === last.type) : undefined
  return {
    ...state,
    reports: state.reports.map((r) => sent.get(r.id) ?? r),
    notices: [...notices, ...state.notices],
    // 완료 화면을 보고 있으면 접수번호가 바로 채워지도록
    lastSubmission:
      last && lastSent ? { ...last, status: '접수 완료', receiptNo: lastSent.receiptNo, holdReason: undefined } : last,
  }
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'navigate':
      return {
        ...state,
        screen: action.screen,
        regStep: STEP_SCREENS.includes(action.screen) ? 0 : state.regStep,
        demo: { ...state.demo, prefill: false },
        changeDraft: [],
      }
    case 'setRegStep':
      return { ...state, regStep: action.step }
    case 'jump':
      return {
        ...state,
        screen: action.screen,
        regStep: action.regStep,
        // 신고 2단계 이후로 바로 갈 때는 예시 데이터를 채워 빈 화면을 막음
        demo: {
          ...state.demo,
          key: state.demo.key + 1,
          prefill: STEP_SCREENS.includes(action.screen) && action.regStep > 0,
        },
        lastSubmission: action.screen === 'complete' ? (state.lastSubmission ?? SAMPLE_SUBMISSION) : state.lastSubmission,
        toast: null,
      }
    case 'setSkyPreview':
      return { ...state, demo: { ...state.demo, sky: action.sky } }
    case 'login':
      // 가입 때 적은 어선은 신고 화면에 미리 채우도록 반영
      return {
        ...state,
        captain: action.captain,
        vessel: action.vessel ? { ...state.vessel, ...action.vessel } : state.vessel,
        screen: 'home',
      }
    case 'submitInitialRegistration':
      return {
        ...addReport(
          state,
          'initial',
          `승선원 ${action.crew.length}명 최초 등록`,
          action.date,
          { vessel: action.vessel, crew: newCrew(action.crew) },
          action.hold,
        ),
        // 선장 정보는 다음 신고 때 미리 채우도록 저장
        captain: { ...state.captain, ...action.reporter },
      }
    case 'submitCrewChange': {
      const { disembark, reboard, added, fishery, avgFishingDays } = action.change
      const crew = [
        ...state.crew.map((m) =>
          disembark.includes(m.id) ? { ...m, aboard: false } : reboard.includes(m.id) ? { ...m, aboard: true } : m,
        ),
        ...newCrew(added),
      ]
      const vessel = {
        ...state.vessel,
        ...(fishery && { fishery }),
        ...(avgFishingDays && { avgFishingDays }),
      }
      // 하선 기록 — 이름·번호는 빼고 통계에 쓸 값만 남김
      const disembarks = state.crew
        .filter((m) => disembark.includes(m.id))
        .map((m) => ({
          date: formatDate(action.date),
          reason: action.change.reasons[m.id] ?? '기타',
          nationality: m.nationality,
          role: m.role,
          fishery: vessel.fishery,
          port: vessel.port,
        }))
      return {
        ...addReport(state, 'change', describeChange(action.change), action.date, { vessel, crew }, action.hold),
        disembarks: [...state.disembarks, ...disembarks],
        changeDraft: [],
      }
    }
    case 'sendOutbox':
      return sendOutbox(state, action.date, action.port)
    case 'depart': {
      const since = `${pad(action.date.getHours())}:${pad(action.date.getMinutes())}`
      return {
        ...state,
        voyage: { status: 'sea', since, crewCount: action.crewCount },
        checks: [
          ...state.checks,
          { date: formatDate(action.date), roster: action.crewCount, confirmed: action.crewCount, extra: false, matched: true },
        ],
        notices: [
          {
            id: `n${state.notices.length + 1}`,
            title: '출항 전 승선 확인을 마쳤어요',
            body: `명부 ${action.crewCount}명과 실제 인원이 같아요 · ${since} 출항 · 확인 결과는 해경 명부에도 표시돼요`,
            date: formatDate(action.date),
            read: false,
          },
          ...state.notices,
        ],
        screen: 'home',
      }
    }
    case 'arrive':
      return { ...state, voyage: { status: 'port' } }
    case 'fixMismatch':
      // 불일치도 기록 — 출항 전에 바로잡은 건수가 이 앱의 핵심 효과
      return {
        ...state,
        checks: [
          ...state.checks,
          {
            date: formatDate(action.date),
            roster: action.roster,
            confirmed: action.roster - action.missing.length,
            extra: action.extra,
            matched: false,
          },
        ],
        changeDraft: action.missing,
        screen: 'crewChange',
        regStep: 0,
        demo: { ...state.demo, prefill: false },
      }
    case 'setSignalPreview':
      return { ...state, demo: { ...state.demo, signal: action.signal } }
    case 'readAllNotices':
      return state.notices.some((n) => !n.read)
        ? { ...state, notices: state.notices.map((n) => ({ ...n, read: true })) }
        : state
    case 'showToast':
      return { ...state, toast: action.toast }
    case 'hideToast':
      return state.toast?.id === action.id ? { ...state, toast: null } : state
  }
}

let toastSeq = 0

/** 기기의 실제 연결 상태 (navigator.onLine) */
function subscribeOnline(cb: () => void) {
  window.addEventListener('online', cb)
  window.addEventListener('offline', cb)
  return () => {
    window.removeEventListener('online', cb)
    window.removeEventListener('offline', cb)
  }
}
const getOnline = () => navigator.onLine

export function useAppStore() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const deviceOnline = useSyncExternalStore(subscribeOnline, getOnline)
  /** 지금 신고를 보낼 수 있는지 — 미리보기에서 '전파 없음'을 고르면 끊긴 것으로 봄 */
  const online = deviceOnline && state.demo.signal !== 'off'
  const waitingCount = state.reports.filter((r) => r.status === '전송 대기').length
  const atSea = state.voyage.status === 'sea'
  /** 지금 바로 보낼 수 있는 보관 신고 수 */
  const sendableCount = online ? state.reports.filter((r) => isSendable(r, !atSea)).length : 0
  /** 신고를 지금 못 보내는 이유 — 변동 신고는 출항 중이면 입항 뒤에 */
  const holdInitial: HoldReason | null = online ? null : 'signal'
  const holdChange: HoldReason | null = atSea ? 'sea' : holdInitial

  const navigate = useCallback((screen: ScreenId) => dispatch({ type: 'navigate', screen }), [])
  const login = useCallback(
    (captain: Captain, vessel?: Pick<Vessel, 'name' | 'number'>) => dispatch({ type: 'login', captain, vessel }),
    [],
  )
  const submitInitialRegistration = useCallback(
    (vessel: Vessel, crew: CrewInput[], reporter: Captain) =>
      dispatch({ type: 'submitInitialRegistration', vessel, crew, reporter, date: new Date(), hold: holdInitial }),
    [holdInitial],
  )
  const submitCrewChange = useCallback(
    (change: CrewChange) => dispatch({ type: 'submitCrewChange', change, date: new Date(), hold: holdChange }),
    [holdChange],
  )
  const depart = useCallback(
    (crewCount: number) => dispatch({ type: 'depart', crewCount, date: new Date() }),
    [],
  )
  const arrive = useCallback(() => dispatch({ type: 'arrive' }), [])
  const fixMismatch = useCallback(
    (roster: number, missing: string[], extra: boolean) =>
      dispatch({ type: 'fixMismatch', roster, missing, extra, date: new Date() }),
    [],
  )
  const setRegStep = useCallback((step: number) => dispatch({ type: 'setRegStep', step }), [])
  const jumpTo = useCallback(
    (screen: ScreenId, regStep = 0) => dispatch({ type: 'jump', screen, regStep }),
    [],
  )
  const setSkyPreview = useCallback(
    (sky: AppState['demo']['sky']) => dispatch({ type: 'setSkyPreview', sky }),
    [],
  )
  const readAllNotices = useCallback(() => dispatch({ type: 'readAllNotices' }), [])
  const setSignalPreview = useCallback(
    (signal: SignalPreview) => dispatch({ type: 'setSignalPreview', signal }),
    [],
  )
  const showToast = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    dispatch({ type: 'showToast', toast: { id: ++toastSeq, message, tone } })
  }, [])

  // 전파가 잡히고(변동 신고는 입항도 해야) 보낼 수 있게 되면 보관한 신고를 자동 전송 (잠깐 뒤에)
  useEffect(() => {
    if (sendableCount === 0) return
    const timer = window.setTimeout(() => {
      dispatch({ type: 'sendOutbox', date: new Date(), port: !atSea })
      dispatch({
        type: 'showToast',
        toast: { id: ++toastSeq, message: `보관한 신고 ${sendableCount}건을 보냈어요.`, tone: 'success' },
      })
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [sendableCount, atSea])

  // 토스트 자동 닫힘
  useEffect(() => {
    if (!state.toast) return
    const id = state.toast.id
    const timer = window.setTimeout(() => dispatch({ type: 'hideToast', id }), 2400)
    return () => window.clearTimeout(timer)
  }, [state.toast])

  return {
    state,
    online,
    deviceOnline,
    waitingCount,
    sendableCount,
    atSea,
    holdInitial,
    holdChange,
    depart,
    arrive,
    fixMismatch,
    navigate,
    login,
    submitInitialRegistration,
    submitCrewChange,
    setRegStep,
    jumpTo,
    setSkyPreview,
    readAllNotices,
    setSignalPreview,
    showToast,
  }
}

export type AppStore = ReturnType<typeof useAppStore>

import { useCallback, useEffect, useReducer } from 'react'
import { INITIAL_CREW, INITIAL_NOTICES, INITIAL_REPORTS, INITIAL_VESSEL, REPORT_TITLE } from './constants'
import type {
  AppState,
  Captain,
  CrewChange,
  CrewInput,
  CrewMember,
  Report,
  ScreenId,
  Toast,
  Vessel,
} from './types'

type Action =
  | { type: 'navigate'; screen: ScreenId }
  | { type: 'login'; captain: Captain; vessel?: Pick<Vessel, 'name' | 'number'> }
  | { type: 'submitInitialRegistration'; vessel: Vessel; crew: CrewInput[]; reporter: Captain; date: Date }
  | { type: 'submitCrewChange'; change: CrewChange; date: Date }
  | { type: 'depart'; ids: string[]; added: CrewInput[]; date: Date }
  | { type: 'fixBoarding'; ids: string[]; added: CrewInput[]; date: Date }
  | { type: 'arrive' }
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
  voyage: { status: 'port' },
  checks: [],
  lastAboard: ['c1', 'c2', 'c3', 'c4', 'c5'],
  lastSubmission: null,
  regStep: 0,
  demo: { key: 0, prefill: false, sky: 'auto' },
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

const newCrew = (list: CrewInput[], aboard = false): CrewMember[] =>
  list.map((c, i) => ({ ...c, id: `c${Date.now()}-${i}`, aboard }))

/** 명단에 있는 선원 — 그만둔 사람과 오늘만 타는 일일 선원은 뺌 */
export const registeredCrew = (crew: CrewMember[]) => crew.filter((m) => !m.left && !m.daily)

/** 명단 변경 요약 문구 — 예: 추가 1명 · 제외 1명 · 업종 변경 */
export function describeChange(change: CrewChange) {
  const boarding = change.added.length + change.reboard.length
  const parts: string[] = []
  if (boarding) parts.push(`추가 ${boarding}명`)
  if (change.disembark.length) parts.push(`제외 ${change.disembark.length}명`)
  if (change.fishery) parts.push('업종 변경')
  if (change.avgFishingDays) parts.push('평균조업일수 변경')
  return parts.join(' · ')
}

/** 신고 제출 공통 처리 — 이력·알림·완료 화면 정보 */
function addReport(
  state: AppState,
  type: Report['type'],
  summary: string,
  date: Date,
  next: Pick<AppState, 'vessel' | 'crew'>,
): AppState {
  const report: Report = {
    id: `r${state.reports.length + 1}`,
    type,
    date: formatDate(date),
    summary,
    status: '접수 완료',
    receiptNo: receiptNo(date, state.reports.length + 1),
  }
  return {
    ...state,
    ...next,
    reports: [report, ...state.reports],
    notices: [
      {
        id: `n${state.notices.length + 1}`,
        title: `${REPORT_TITLE[type]} 접수됐어요`,
        body: `접수번호 ${report.receiptNo} · ${summary}`,
        date: report.date,
        read: false,
      },
      ...state.notices,
    ],
    lastSubmission: {
      type,
      receiptNo: report.receiptNo,
      vesselName: next.vessel.name,
      crewCount: type === 'boarding' ? next.crew.filter((m) => m.aboard).length : registeredCrew(next.crew).length,
      status: report.status,
    },
    screen: 'complete',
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
        // 새로 가입한 선장은 아직 등록한 선원이 없음 — 홈에 '선원 명단 등록'이 먼저 보임
        ...(action.vessel && { crew: [], reports: [], notices: [], lastAboard: [] }),
        screen: 'home',
      }
    case 'submitInitialRegistration':
      return {
        ...addReport(
          state,
          'initial',
          `선원 ${action.crew.length}명 최초 등록`,
          action.date,
          { vessel: action.vessel, crew: newCrew(action.crew) },
        ),
        // 선장 정보는 다음 신고 때 미리 채우도록 저장
        captain: { ...state.captain, ...action.reporter },
        lastAboard: [],
      }
    case 'submitCrewChange': {
      const { disembark, reboard, added, fishery, avgFishingDays } = action.change
      const crew = [
        ...state.crew.map((m) =>
          disembark.includes(m.id) ? { ...m, left: true } : reboard.includes(m.id) ? { ...m, left: false } : m,
        ),
        ...newCrew(added),
      ]
      const vessel = {
        ...state.vessel,
        ...(fishery && { fishery }),
        ...(avgFishingDays && { avgFishingDays }),
      }
      return addReport(state, 'change', describeChange(action.change), action.date, { vessel, crew })
    }
    case 'depart': {
      // 승선 체크가 곧 이번 출항의 승선 신고 — 체크한 사람만 해경 명부로 감
      const since = `${pad(action.date.getHours())}:${pad(action.date.getMinutes())}`
      const crew = [
        ...state.crew.map((m) => ({ ...m, aboard: action.ids.includes(m.id) })),
        ...newCrew(action.added, true),
      ]
      const aboard = crew.filter((m) => m.aboard).map((m) => m.id)
      const changed =
        state.lastAboard.length > 0 &&
        (aboard.length !== state.lastAboard.length || aboard.some((id) => !state.lastAboard.includes(id)))
      return {
        ...addReport(state, 'boarding', `${aboard.length}명 승선 · ${since} 출항`, action.date, {
          vessel: state.vessel,
          crew,
        }),
        voyage: { status: 'sea', since, crewCount: aboard.length },
        checks: [...state.checks, { date: formatDate(action.date), crewCount: aboard.length, daily: action.added.filter((m) => m.daily).length, changed }],
        lastAboard: aboard,
      }
    }
    case 'fixBoarding': {
      // 잘못 체크하고 출항했을 때 — 출항 시각은 그대로 두고 탄 사람만 고쳐 다시 신고
      const crew = [
        ...state.crew
          .map((m) => ({ ...m, aboard: action.ids.includes(m.id) }))
          .filter((m) => m.aboard || !m.daily),
        ...newCrew(action.added, true),
      ]
      const aboard = crew.filter((m) => m.aboard)
      const next = addReport(
        state,
        'boarding',
        `승선 인원 고침 ${state.voyage.crewCount}명 → ${aboard.length}명`,
        action.date,
        { vessel: state.vessel, crew },
      )
      return {
        ...next,
        lastSubmission: next.lastSubmission && { ...next.lastSubmission, fixed: true },
        voyage: { ...state.voyage, crewCount: aboard.length },
        checks: state.checks.map((c, i) =>
          i === state.checks.length - 1
            ? { ...c, crewCount: aboard.length, daily: aboard.filter((m) => m.daily).length }
            : c,
        ),
        lastAboard: aboard.map((m) => m.id),
      }
    }
    case 'arrive':
      // 입항하면 모두 내린 것 — 체크를 비우고 일일 선원은 명단에서 뺌 (같은 날 다시 나가면 새로 체크)
      return {
        ...state,
        voyage: { status: 'port' },
        crew: state.crew.filter((m) => !m.daily).map((m) => ({ ...m, aboard: false })),
      }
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

export function useAppStore() {
  const [state, dispatch] = useReducer(reducer, initialState)

  const navigate = useCallback((screen: ScreenId) => dispatch({ type: 'navigate', screen }), [])
  const login = useCallback(
    (captain: Captain, vessel?: Pick<Vessel, 'name' | 'number'>) => dispatch({ type: 'login', captain, vessel }),
    [],
  )
  const submitInitialRegistration = useCallback(
    (vessel: Vessel, crew: CrewInput[], reporter: Captain) =>
      dispatch({ type: 'submitInitialRegistration', vessel, crew, reporter, date: new Date() }),
    [],
  )
  const submitCrewChange = useCallback(
    (change: CrewChange) => dispatch({ type: 'submitCrewChange', change, date: new Date() }),
    [],
  )
  const depart = useCallback(
    (ids: string[], added: CrewInput[]) => dispatch({ type: 'depart', ids, added, date: new Date() }),
    [],
  )
  const fixBoarding = useCallback(
    (ids: string[], added: CrewInput[]) => dispatch({ type: 'fixBoarding', ids, added, date: new Date() }),
    [],
  )
  const arrive = useCallback(() => dispatch({ type: 'arrive' }), [])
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
  const showToast = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    dispatch({ type: 'showToast', toast: { id: ++toastSeq, message, tone } })
  }, [])

  // 토스트 자동 닫힘
  useEffect(() => {
    if (!state.toast) return
    const id = state.toast.id
    const timer = window.setTimeout(() => dispatch({ type: 'hideToast', id }), 2400)
    return () => window.clearTimeout(timer)
  }, [state.toast])

  return {
    state,
    depart,
    fixBoarding,
    arrive,
    navigate,
    login,
    submitInitialRegistration,
    submitCrewChange,
    setRegStep,
    jumpTo,
    setSkyPreview,
    readAllNotices,
    showToast,
  }
}

export type AppStore = ReturnType<typeof useAppStore>

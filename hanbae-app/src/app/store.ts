import { useCallback, useEffect, useReducer } from 'react'
import { INITIAL_CREW, INITIAL_REPORTS, INITIAL_VESSEL } from './constants'
import type { AppState, Captain, CrewInput, Report, ScreenId, Toast, Vessel } from './types'

type Action =
  | { type: 'navigate'; screen: ScreenId }
  | { type: 'login'; captain: Captain }
  | { type: 'submitInitialRegistration'; vessel: Vessel; crew: CrewInput[]; date: Date }
  | { type: 'setRegStep'; step: number }
  | { type: 'jump'; screen: ScreenId; regStep: number }
  | { type: 'setSkyPreview'; sky: AppState['demo']['sky'] }
  | { type: 'showToast'; toast: Toast }
  | { type: 'hideToast'; id: number }

const initialState: AppState = {
  screen: 'splash',
  captain: null,
  vessel: INITIAL_VESSEL,
  crew: INITIAL_CREW,
  reports: INITIAL_REPORTS,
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

const pad = (n: number) => String(n).padStart(2, '0')
const formatDate = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
/** 접수번호 예: HB-20261207-0002 (서버 연동 전 임시 규칙) */
const receiptNo = (d: Date, seq: number) =>
  `HB-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${String(seq).padStart(4, '0')}`

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'navigate':
      return {
        ...state,
        screen: action.screen,
        regStep: action.screen === 'initialRegistration' ? 0 : state.regStep,
        demo: { ...state.demo, prefill: false },
      }
    case 'setRegStep':
      return { ...state, regStep: action.step }
    case 'jump':
      return {
        ...state,
        screen: action.screen,
        regStep: action.regStep,
        // 등록 2·3단계로 바로 갈 때는 예시 데이터를 채워 빈 화면을 막음
        demo: {
          ...state.demo,
          key: state.demo.key + 1,
          prefill: action.screen === 'initialRegistration' && action.regStep > 0,
        },
        lastSubmission: action.screen === 'complete' ? (state.lastSubmission ?? SAMPLE_SUBMISSION) : state.lastSubmission,
        toast: null,
      }
    case 'setSkyPreview':
      return { ...state, demo: { ...state.demo, sky: action.sky } }
    case 'login':
      return { ...state, captain: action.captain, screen: 'home' }
    case 'submitInitialRegistration': {
      const seq = state.reports.length + 1
      const report: Report = {
        id: `r${seq}`,
        type: 'initial',
        date: formatDate(action.date),
        summary: `승선원 ${action.crew.length}명 최초 등록`,
        status: '접수 완료',
      }
      return {
        ...state,
        vessel: action.vessel,
        crew: action.crew.map((c, i) => ({ ...c, id: `c${Date.now()}-${i}`, aboard: true })),
        reports: [report, ...state.reports],
        lastSubmission: {
          type: 'initial',
          receiptNo: receiptNo(action.date, seq),
          vesselName: action.vessel.name,
          crewCount: action.crew.length,
          status: report.status,
        },
        screen: 'complete',
      }
    }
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
  const login = useCallback((captain: Captain) => dispatch({ type: 'login', captain }), [])
  const submitInitialRegistration = useCallback(
    (vessel: Vessel, crew: CrewInput[]) =>
      dispatch({ type: 'submitInitialRegistration', vessel, crew, date: new Date() }),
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

  return { state, navigate, login, submitInitialRegistration, setRegStep, jumpTo, setSkyPreview, showToast }
}

export type AppStore = ReturnType<typeof useAppStore>

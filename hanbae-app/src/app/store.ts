import { useCallback, useEffect, useReducer } from 'react'
import { INITIAL_CREW, INITIAL_REPORTS, INITIAL_VESSEL } from './constants'
import type { AppState, Captain, CrewInput, Report, ScreenId, Toast, Vessel } from './types'

type Action =
  | { type: 'navigate'; screen: ScreenId }
  | { type: 'login'; captain: Captain }
  | { type: 'submitInitialRegistration'; vessel: Vessel; crew: CrewInput[]; date: Date }
  | { type: 'showToast'; toast: Toast }
  | { type: 'hideToast'; id: number }

const initialState: AppState = {
  screen: 'splash',
  captain: null,
  vessel: INITIAL_VESSEL,
  crew: INITIAL_CREW,
  reports: INITIAL_REPORTS,
  lastSubmission: null,
  toast: null,
}

const pad = (n: number) => String(n).padStart(2, '0')
const formatDate = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
/** 접수번호 예: HB-20261207-0002 (서버 연동 전 임시 규칙) */
const receiptNo = (d: Date, seq: number) =>
  `HB-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${String(seq).padStart(4, '0')}`

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'navigate':
      return { ...state, screen: action.screen }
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

  return { state, navigate, login, submitInitialRegistration, showToast }
}

export type AppStore = ReturnType<typeof useAppStore>

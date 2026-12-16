import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { registeredCrew, useAppStore } from './store'
import { getSkyPhase, getSunTimes, useNow, type SkyPhase } from './sky'
import { TAB_SCREENS } from './constants'
import type { TabId } from './types'
import BottomNav from '../components/BottomNav'
import Toast from '../components/Toast'
import SplashScreen from '../screens/SplashScreen'
import LoginScreen from '../screens/LoginScreen'
import SignupScreen from '../screens/SignupScreen'
import HomeScreen from '../screens/HomeScreen'
import InitialRegistrationScreen from '../screens/InitialRegistrationScreen'
import CompleteScreen from '../screens/CompleteScreen'
import CrewChangeScreen from '../screens/CrewChangeScreen'
import CrewScreen from '../screens/CrewScreen'
import HistoryScreen from '../screens/HistoryScreen'
import NotificationsScreen from '../screens/NotificationsScreen'
import FlowPanel from '../demo/FlowPanel'
import DataPanel from '../demo/DataPanel'
import ComparePanel from '../demo/ComparePanel'
import CoastGuardPanel from '../demo/CoastGuardPanel'
import DepartureCheckScreen from '../screens/DepartureCheckScreen'
import TextSizeSheet from '../components/TextSizeSheet'
import EmergencySheet from '../components/EmergencySheet'
import ArriveSheet from '../components/ArriveSheet'
import { useTextScale } from './textScale'

export default function App() {
  const store = useAppStore()
  const { state, navigate } = store
  const scrollRef = useRef<HTMLDivElement>(null)
  const textScale = useTextScale()
  const [textSizeOpen, setTextSizeOpen] = useState(false)
  const closeTextSize = useCallback(() => setTextSizeOpen(false), [])
  const [emergencyOpen, setEmergencyOpen] = useState(false)
  const closeEmergency = useCallback(() => setEmergencyOpen(false), [])
  const [arriveOpen, setArriveOpen] = useState(false)
  const closeArrive = useCallback(() => setArriveOpen(false), [])

  // 화면 이동 시 항상 맨 위로
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [state.screen, state.demo.key])

  const showNav = TAB_SCREENS.includes(state.screen)

  // 홈 하늘: 선적항 기준 일출·일몰로 단계 결정 (플로우 패널에서 미리보기로 덮어쓸 수 있음)
  const now = useNow()
  const sunTimes = useMemo(() => getSunTimes(now, state.vessel.port), [now, state.vessel.port])
  const skyPhase: SkyPhase = state.demo.sky === 'auto' ? getSkyPhase(now, sunTimes) : state.demo.sky

  function renderScreen() {
    switch (state.screen) {
      case 'splash':
        return <SplashScreen onStart={() => navigate('login')} />
      case 'login':
        return <LoginScreen store={store} />
      case 'signup':
        return <SignupScreen store={store} />
      case 'home':
        return (
          <HomeScreen
            store={store}
            skyPhase={skyPhase}
            sunTimes={sunTimes}
            onTextSize={() => setTextSizeOpen(true)}
            onEmergency={() => setEmergencyOpen(true)}
            onArrive={() => setArriveOpen(true)}
          />
        )
      case 'initialRegistration':
        return <InitialRegistrationScreen key={state.demo.key} store={store} />
      case 'complete':
        return <CompleteScreen store={store} />
      case 'crewChange':
        return <CrewChangeScreen key={state.demo.key} store={store} />
      case 'crew':
        return <CrewScreen store={store} />
      case 'history':
        return <HistoryScreen store={store} />
      case 'notifications':
        return <NotificationsScreen store={store} />
      case 'departureCheck':
        return <DepartureCheckScreen key={state.demo.key} store={store} />
    }
  }

  return (
    <div className="stage">
      <div
        className={`device${state.screen === 'splash' ? ' device-onboarding' : ''}${showNav ? ' device-gray' : ''}`}
        style={{ '--text-scale': textScale.value } as CSSProperties}
        aria-label="iPhone 15 Pro 화면 393×852"
      >
        <div className="status-bar" aria-hidden="true" />
        <div className="viewport" ref={scrollRef}>
          {renderScreen()}
        </div>
        {showNav && (
          <BottomNav
            active={state.screen as TabId}
            onSelect={navigate}
            unread={state.notices.filter((n) => !n.read).length}
          />
        )}
        <div className="home-indicator" aria-hidden="true" />
        {state.toast && <Toast key={state.toast.id} toast={state.toast} />}
        {textSizeOpen && (
          <TextSizeSheet value={textScale.id} onChange={textScale.change} onClose={closeTextSize} />
        )}
        {arriveOpen && (
          <ArriveSheet
            crewCount={state.voyage.crewCount ?? 0}
            onConfirm={() => {
              store.arrive()
              closeArrive()
            }}
            onClose={closeArrive}
          />
        )}
        {emergencyOpen && (
          <EmergencySheet
            vesselName={state.vessel.name}
            crewCount={state.voyage.status === 'sea' ? state.crew.filter((m) => m.aboard).length : registeredCrew(state.crew).length}
            voyage={state.voyage}
            onClose={closeEmergency}
          />
        )}
      </div>
      <FlowPanel
        screen={state.screen}
        regStep={state.regStep}
        onJump={store.jumpTo}
        sky={state.demo.sky}
        autoPhase={getSkyPhase(now, sunTimes)}
        onSkyChange={(sky) => {
          store.setSkyPreview(sky)
          if (state.screen !== 'home') store.jumpTo('home')
        }}
      />
      <ComparePanel />
      <CoastGuardPanel state={state} />
      <DataPanel state={state} />
    </div>
  )
}

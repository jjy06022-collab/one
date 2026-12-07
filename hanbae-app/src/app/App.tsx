import { useEffect, useRef } from 'react'
import { useAppStore } from './store'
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
import PlaceholderScreen from '../screens/PlaceholderScreen'
import FlowPanel from '../demo/FlowPanel'

export default function App() {
  const store = useAppStore()
  const { state, navigate } = store
  const scrollRef = useRef<HTMLDivElement>(null)

  // 화면 이동 시 항상 맨 위로
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [state.screen, state.demo.key])

  const showNav = TAB_SCREENS.includes(state.screen)

  function renderScreen() {
    switch (state.screen) {
      case 'splash':
        return <SplashScreen onStart={() => navigate('login')} />
      case 'login':
        return <LoginScreen store={store} />
      case 'signup':
        return <SignupScreen store={store} />
      case 'home':
        return <HomeScreen store={store} />
      case 'initialRegistration':
        return <InitialRegistrationScreen key={state.demo.key} store={store} />
      case 'complete':
        return <CompleteScreen store={store} />
      case 'crewChange':
        return <PlaceholderScreen title="승선원 변동 신고" onBack={() => navigate('home')} />
      case 'crew':
        return <PlaceholderScreen title="승선원" />
      case 'history':
        return <PlaceholderScreen title="신고 이력" />
      case 'notifications':
        return <PlaceholderScreen title="알림" />
    }
  }

  return (
    <div className="stage">
      <div
        className={`device${state.screen === 'splash' ? ' device-onboarding' : ''}`}
        aria-label="iPhone 15 Pro 화면 393×852"
      >
        <div className="status-bar" aria-hidden="true" />
        <div className="viewport" ref={scrollRef}>
          {renderScreen()}
        </div>
        {showNav && <BottomNav active={state.screen as TabId} onSelect={navigate} />}
        <div className="home-indicator" aria-hidden="true" />
        {state.toast && <Toast key={state.toast.id} toast={state.toast} />}
      </div>
      <FlowPanel screen={state.screen} regStep={state.regStep} onJump={store.jumpTo} />
    </div>
  )
}

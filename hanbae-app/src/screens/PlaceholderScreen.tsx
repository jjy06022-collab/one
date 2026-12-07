import Header from '../components/Header'

/** 다음 단계에서 구현할 화면의 임시 자리 */
export default function PlaceholderScreen({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <div className="screen">
      <Header title={title} onBack={onBack} />
      <main className="screen-body">
        <p className="muted">준비 중인 화면입니다.</p>
      </main>
    </div>
  )
}

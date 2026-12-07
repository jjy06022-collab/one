import Icon from './Icon'

interface Props {
  title: string
  onBack?: () => void
}

export default function Header({ title, onBack }: Props) {
  return (
    <header className={`header${onBack ? '' : ' header-tab'}`}>
      {onBack ? (
        <button type="button" className="icon-btn" aria-label="뒤로 가기" onClick={onBack}>
          <Icon name="back" />
        </button>
      ) : (
        <span className="icon-btn-spacer" aria-hidden="true" />
      )}
      <h1>{title}</h1>
      <span className="icon-btn-spacer" aria-hidden="true" />
    </header>
  )
}

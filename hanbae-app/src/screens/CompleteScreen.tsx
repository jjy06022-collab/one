import Button from '../components/Button'
import Icon from '../components/Icon'
import { REPORT_TITLE } from '../app/constants'
import type { AppStore } from '../app/store'

export default function CompleteScreen({ store }: { store: AppStore }) {
  const { state, navigate } = store
  const s = state.lastSubmission

  if (!s) {
    return (
      <main className="screen screen-body stack">
        <p className="muted">표시할 신고가 없어요.</p>
        <Button onClick={() => navigate('home')}>홈으로 이동</Button>
      </main>
    )
  }

  // 전파가 없어 휴대폰에 보관한 신고 — 전파가 잡히면 자동 전송되고 이 화면도 접수 완료로 바뀜
  const waiting = s.status === '전송 대기'

  return (
    <main className="screen">
      <div className="screen-body stack complete">
        <div className="complete-head" aria-live="polite">
          <span className={`complete-check${waiting ? ' is-wait' : ''}`} aria-hidden="true">
            <Icon name={waiting ? 'wait' : 'check'} size={44} />
          </span>
          <span className={`badge${waiting ? ' badge-wait' : ''}`}>{s.status}</span>
          <h1>{waiting ? '신고를 휴대폰에 보관했어요' : `${REPORT_TITLE[s.type]} 접수됐어요`}</h1>
          <p className="muted">
            {waiting
              ? s.holdReason === 'sea'
                ? '출항 중에는 변동 신고를 받지 않아요. 입항하면 자동으로 보내고 알림으로 알려드릴게요.'
                : '지금은 전파가 없어요. 전파가 잡히면 자동으로 보내고 알림으로 알려드릴게요.'
              : '처리 결과는 알림으로 알려드릴게요.'}
          </p>
        </div>
        <section className="card" aria-label="접수 정보">
          <dl className="rows">
            <div>
              <dt>접수번호</dt>
              <dd>{waiting ? '보낸 뒤 발급' : s.receiptNo}</dd>
            </div>
            <div>
              <dt>어선명</dt>
              <dd>{s.vesselName}</dd>
            </div>
            <div>
              <dt>승선 인원</dt>
              <dd>{s.crewCount}명</dd>
            </div>
            <div>
              <dt>처리 상태</dt>
              <dd>{s.status}</dd>
            </div>
          </dl>
        </section>
      </div>
      <div className="screen-footer">
        <Button onClick={() => navigate('home')}>홈으로 이동</Button>
        <Button variant="secondary" onClick={() => navigate('history')}>
          신고 이력 보기
        </Button>
      </div>
    </main>
  )
}

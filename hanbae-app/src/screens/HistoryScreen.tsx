import Header from '../components/Header'
import Icon from '../components/Icon'
import { REPORT_TYPE_LABEL } from '../app/constants'
import type { AppStore } from '../app/store'
import { STATUS_TONE } from '../app/constants'

/** 신고 이력 — 최신순, 접수번호와 처리 상태 */
export default function HistoryScreen({ store }: { store: AppStore }) {
  const { reports } = store.state

  return (
    <div className="screen">
      <Header title="신고 이력" />
      <div className="screen-body stack">
        <p className="muted">전체 {reports.length}건 · 최신순</p>
        {reports.length === 0 ? (
          <p className="empty">아직 신고 내역이 없어요.</p>
        ) : (
          <ul className="history-list">
            {reports.map((r) => (
              <li key={r.id} className="report-row">
                <span className={`action-icon ${r.type === 'initial' ? 'tone-blue' : 'tone-teal'}`}>
                  <Icon name={r.type === 'initial' ? 'plus' : 'swap'} />
                </span>
                <span className="action-text">
                  <strong>{r.summary}</strong>
                  <span>
                    {REPORT_TYPE_LABEL[r.type]} · {r.date}
                  </span>
                  <span className="receipt">
                    {r.status === '전송 대기'
                      ? r.holdReason === 'sea'
                        ? '입항하면 자동으로 보내요'
                        : '전파가 잡히면 자동으로 보내요'
                      : `접수번호 ${r.receiptNo}`}
                  </span>
                </span>
                <span className={`status-badge${STATUS_TONE[r.status]}`}>
                  {r.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

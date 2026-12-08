/**
 * 목업 밖 비교 패널 — 기존 신고 방식의 문제와 한배로 달라지는 점 (발표 자료와 같은 근거)
 * 근거: 해양경찰청 어선출입항신고시스템(변동 신고만 가능), 차귀도 전복 사고 보도(신고 8명·실제 11명)
 */
const ROWS: { topic: string; before: string; after: string }[] = [
  {
    topic: '최초 승선원 신고',
    before: '서면 신고서를 써서 파출소에 직접 방문',
    after: '앱에서 선장·어선·명부 4단계로 등록',
  },
  {
    topic: '승선원 변동 신고',
    before: '해경 앱·웹은 변동 신고만 가능, 최초 신고는 따로',
    after: '최초 등록과 변동 신고를 한 앱에서, 같은 명부로',
  },
  {
    topic: '출항 전 인원 확인',
    before: '확인 절차 없음 → 신고 8명인데 실제 11명 승선 (차귀도 전복 사고)',
    after: '출항 전에 한 명씩 확인, 다르면 명부부터 고치고 출항',
  },
  {
    topic: '사고 때 승선자 파악',
    before: '선주·수협·가족에게 전화해 실제로 탄 사람부터 확인',
    after: '해경이 출항 전 확인된 명부를 바로 조회해 수색 인원 확정',
  },
  {
    topic: '출항 중·전파 없을 때',
    before: '출항 중에는 변동 신고 불가, 바다에서는 보낼 방법 없음',
    after: '휴대폰에 보관했다가 입항·전파가 잡히면 자동 전송',
  },
  {
    topic: '남는 데이터',
    before: '종이 서류 — 모아서 분석하기 어려움',
    after: '하선 사유·명부 일치율·전송 지연이 통계로 쌓임',
  },
]

export default function ComparePanel() {
  return (
    <section className="compare" aria-labelledby="compare-title">
      <header className="data-head">
        <h2 id="compare-title">왜 만들었나 — 기존 신고 vs 한배</h2>
        <p>번거로운 신고 때문에 명부가 부정확해지고, 사고 때 실제 승선자를 파악하기 어려워요.</p>
      </header>
      <table className="compare-table">
        <thead>
          <tr>
            <th scope="col">구분</th>
            <th scope="col">기존</th>
            <th scope="col">한배</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.topic}>
              <th scope="row">{r.topic}</th>
              <td>{r.before}</td>
              <td>{r.after}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

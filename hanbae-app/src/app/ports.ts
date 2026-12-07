/**
 * 전국 주요 어항 — 주 출입항 드롭다운과 일출·일몰 계산에 사용
 * 좌표는 항구 위치 근사값(소수 둘째~셋째 자리). 경도 0.25°가 약 1분 차이라 일출·일몰에는 충분한 정밀도.
 * 실제 서비스에서는 해양수산부 어항 정보(국가·지방 어항 목록)로 교체 권장.
 */
export interface Port {
  name: string
  lat: number
  lon: number
}

export interface PortGroup {
  region: string
  ports: Port[]
}

export const PORT_GROUPS: PortGroup[] = [
  {
    region: '인천',
    ports: [
      { name: '인천항', lat: 37.453, lon: 126.598 },
      { name: '연평항', lat: 37.664, lon: 125.7 },
      { name: '용기포항(백령도)', lat: 37.952, lon: 124.736 },
    ],
  },
  {
    region: '경기',
    ports: [
      { name: '대명항', lat: 37.642, lon: 126.531 },
      { name: '전곡항', lat: 37.187, lon: 126.651 },
      { name: '궁평항', lat: 37.116, lon: 126.68 },
    ],
  },
  {
    region: '충남',
    ports: [
      { name: '삼길포항', lat: 37.003, lon: 126.453 },
      { name: '안흥항', lat: 36.675, lon: 126.142 },
      { name: '대천항', lat: 36.33, lon: 126.508 },
      { name: '무창포항', lat: 36.247, lon: 126.537 },
    ],
  },
  {
    region: '전북',
    ports: [
      { name: '비응항', lat: 35.938, lon: 126.527 },
      { name: '격포항', lat: 35.622, lon: 126.468 },
    ],
  },
  {
    region: '전남',
    ports: [
      { name: '목포항', lat: 34.785, lon: 126.384 },
      { name: '예리항(흑산도)', lat: 34.684, lon: 125.432 },
      { name: '서망항(진도)', lat: 34.377, lon: 126.165 },
      { name: '완도항', lat: 34.312, lon: 126.757 },
      { name: '녹동항', lat: 34.523, lon: 127.141 },
      { name: '여수항', lat: 34.738, lon: 127.744 },
    ],
  },
  {
    region: '경남',
    ports: [
      { name: '미조항', lat: 34.712, lon: 128.047 },
      { name: '삼천포항', lat: 34.923, lon: 128.069 },
      { name: '통영항', lat: 34.843, lon: 128.424 },
      { name: '장승포항', lat: 34.866, lon: 128.734 },
    ],
  },
  {
    region: '부산',
    ports: [
      { name: '다대포항', lat: 35.05, lon: 128.964 },
      { name: '부산남항(자갈치)', lat: 35.095, lon: 129.03 },
      { name: '대변항', lat: 35.223, lon: 129.227 },
    ],
  },
  {
    region: '울산',
    ports: [
      { name: '방어진항', lat: 35.486, lon: 129.433 },
      { name: '정자항', lat: 35.62, lon: 129.453 },
    ],
  },
  {
    region: '경북',
    ports: [
      { name: '감포항', lat: 35.806, lon: 129.506 },
      { name: '구룡포항', lat: 35.988, lon: 129.557 },
      { name: '후포항', lat: 36.678, lon: 129.455 },
      { name: '죽변항', lat: 37.056, lon: 129.423 },
      { name: '저동항(울릉도)', lat: 37.494, lon: 130.913 },
    ],
  },
  {
    region: '강원',
    ports: [
      { name: '삼척항', lat: 37.43, lon: 129.19 },
      { name: '묵호항', lat: 37.551, lon: 129.116 },
      { name: '주문진항', lat: 37.896, lon: 128.83 },
      { name: '속초항', lat: 38.205, lon: 128.594 },
      { name: '대진항', lat: 38.497, lon: 128.428 },
    ],
  },
  {
    region: '제주',
    ports: [
      { name: '제주항', lat: 33.519, lon: 126.543 },
      { name: '애월항', lat: 33.465, lon: 126.317 },
      { name: '한림항', lat: 33.413, lon: 126.263 },
      { name: '모슬포항', lat: 33.215, lon: 126.252 },
      { name: '화순항', lat: 33.237, lon: 126.333 },
      { name: '서귀포항', lat: 33.239, lon: 126.563 },
      { name: '성산포항', lat: 33.474, lon: 126.935 },
      { name: '추자항', lat: 33.957, lon: 126.3 },
    ],
  },
]

export const DEFAULT_PORT = '제주항'

const PORT_INDEX = new Map(PORT_GROUPS.flatMap((g) => g.ports.map((p) => [p.name, p] as const)))

/** 항구 이름 → 좌표 (목록에 없으면 기본 항구) */
export function findPort(name: string): Port {
  return PORT_INDEX.get(name) ?? PORT_INDEX.get(DEFAULT_PORT)!
}

/** 드롭다운용 그룹 */
export const PORT_OPTION_GROUPS = PORT_GROUPS.map((g) => ({ label: g.region, options: g.ports.map((p) => p.name) }))

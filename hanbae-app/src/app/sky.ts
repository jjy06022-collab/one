import { useEffect, useState } from 'react'

/**
 * 일출·일몰 계산과 하늘 단계 — 외부 API 없이 기기에서 계산 (NOAA 근사식, 오차 약 1~2분)
 */

export type SkyPhase = 'dawn' | 'day' | 'sunset' | 'night'

export const SKY_PHASE_LABEL: Record<SkyPhase, string> = {
  dawn: '해 뜨는 중',
  day: '낮',
  sunset: '해 지는 중',
  night: '밤',
}

/** 주 출입항 좌표 (위도, 경도) */
export const PORT_COORDS: Record<string, [number, number]> = {
  제주항: [33.519, 126.543],
  서귀포항: [33.239, 126.563],
  한림항: [33.413, 126.263],
  성산포항: [33.474, 126.935],
  모슬포항: [33.215, 126.252],
  화순항: [33.237, 126.333],
  애월항: [33.465, 126.317],
  추자항: [33.957, 126.3],
}
const DEFAULT_COORDS = PORT_COORDS['제주항']

const rad = (deg: number) => (deg * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

export interface SunTimes {
  sunrise: Date
  sunset: Date
}

/** 해당 날짜(기기 시간대 기준)의 일출·일몰 */
export function getSunTimes(date: Date, port: string): SunTimes {
  const [lat, lon] = PORT_COORDS[port] ?? DEFAULT_COORDS
  const y = date.getFullYear()
  const m = date.getMonth()
  const d = date.getDate()
  const dayOfYear = Math.round((Date.UTC(y, m, d) - Date.UTC(y, 0, 1)) / 86_400_000) + 1

  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1)
  const eqTime =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g)
  const hourAngle = deg(
    Math.acos(Math.cos(rad(90.833)) / (Math.cos(rad(lat)) * Math.cos(decl)) - Math.tan(rad(lat)) * Math.tan(decl)),
  )

  // UTC 기준 분 (음수면 전날 UTC) → 해당 날짜 UTC 0시에 더함
  const sunriseMin = 720 - 4 * (lon + hourAngle) - eqTime
  const sunsetMin = 720 - 4 * (lon - hourAngle) - eqTime
  const base = Date.UTC(y, m, d)
  return { sunrise: new Date(base + sunriseMin * 60_000), sunset: new Date(base + sunsetMin * 60_000) }
}

const MIN = 60_000

/** 지금 시각의 하늘 단계 — 일출 전후 40분은 새벽, 일몰 50분 전~30분 후는 노을 */
export function getSkyPhase(now: Date, { sunrise, sunset }: SunTimes): SkyPhase {
  const t = now.getTime()
  if (t >= sunrise.getTime() - 40 * MIN && t < sunrise.getTime() + 40 * MIN) return 'dawn'
  if (t >= sunrise.getTime() + 40 * MIN && t < sunset.getTime() - 50 * MIN) return 'day'
  if (t >= sunset.getTime() - 50 * MIN && t < sunset.getTime() + 30 * MIN) return 'sunset'
  return 'night'
}

export const formatClock = (d: Date) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/** 1분마다 갱신되는 현재 시각 */
export function useNow(intervalMs = MIN) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}

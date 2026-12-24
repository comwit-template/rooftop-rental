import type { Day, Minute } from '@/lib/booking'

/**
 * 해 지는 시각. 날짜와 위도·경도로만 계산하고 인터넷에 묻지 않는다.
 * 미국 해양대기청(NOAA)의 태양 위치 식을 쓴다. 평지 지평선 기준이라 산이나 건물이 가리면 실제로는 더 일찍 넘어간다.
 *
 * 결과는 한국 시각으로 0시부터 센 분이다. 보는 사람의 시간대를 쓰지 않는다.
 */
export type Place = { latitude: number; longitude: number }

/** 해의 윗가장자리가 지평선에 닿을 때. 대기 굴절과 해의 크기를 넣은 각도 */
const SUNSET = 90.833
/** 시민박명이 끝날 때. 이때부터 불 없이는 어둡다. */
const DARK = 96
const KST = 9 * 60

const sin = (degree: number) => Math.sin((degree * Math.PI) / 180)
const cos = (degree: number) => Math.cos((degree * Math.PI) / 180)
const tan = (degree: number) => Math.tan((degree * Math.PI) / 180)
const angle = (radian: number) => (radian * 180) / Math.PI

/** 그 순간의 균시차(분)와 태양 적위(도) */
function sunAt(time: number): { equation: number; declination: number } {
  const century = (time / 86_400_000 + 2440587.5 - 2451545) / 36525
  const longitude = (280.46646 + century * (36000.76983 + century * 0.0003032)) % 360
  const anomaly = 357.52911 + century * (35999.05029 - 0.0001537 * century)
  const eccentricity = 0.016708634 - century * (0.000042037 + 0.0000001267 * century)
  const center =
    sin(anomaly) * (1.914602 - century * (0.004817 + 0.000014 * century)) + sin(2 * anomaly) * (0.019993 - 0.000101 * century) + sin(3 * anomaly) * 0.000289
  const node = 125.04 - 1934.136 * century
  const apparent = longitude + center - 0.00569 - 0.00478 * sin(node)
  const tilt = 23 + (26 + (21.448 - century * (46.815 + century * (0.00059 - century * 0.001813))) / 60) / 60 + 0.00256 * cos(node)
  const y = tan(tilt / 2) ** 2
  const equation =
    4 * angle(y * sin(2 * longitude) - 2 * eccentricity * sin(anomaly) + 4 * eccentricity * y * sin(anomaly) * cos(2 * longitude) - 0.5 * y * y * sin(4 * longitude) - 1.25 * eccentricity ** 2 * sin(2 * anomaly))
  return { equation, declination: angle(Math.asin(sin(tilt) * sin(apparent))) }
}

/** 반올림하지 않은 분 */
function eveningAt(day: Day, { latitude, longitude }: Place, zenith: number): number {
  const midnight = Date.parse(`${day}T00:00:00Z`)
  let utc = 9 * 60
  // 해 지는 순간의 태양 위치로 두 번 다시 계산하면 초 단위까지 맞는다.
  for (let turn = 0; turn < 3; turn += 1) {
    const { equation, declination } = sunAt(midnight + utc * 60_000)
    const hour = angle(Math.acos(cos(zenith) / (cos(latitude) * cos(declination)) - tan(latitude) * tan(declination)))
    utc = 720 - 4 * longitude - equation + 4 * hour
  }
  return utc + KST
}

/** 해 지는 시각. ('2026-12-24', 서울) → 1039 (17:19) */
export const sunsetAt = (day: Day, place: Place): Minute => Math.round(eveningAt(day, place, SUNSET))
/** 어두워지는 시각. 이때쯤 불을 켠다. */
export const darkAt = (day: Day, place: Place): Minute => Math.round(eveningAt(day, place, DARK))
/** 초까지 남긴 값. 한 해의 곡선을 매끄럽게 그릴 때만 쓴다. */
export const sunsetCurve = (day: Day, place: Place): number => eveningAt(day, place, SUNSET)

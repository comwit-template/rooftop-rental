import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-rooftop`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
/** 하루 안의 시각. 0시부터 센 분이고 10분 단위다. DB 의 한 칸이 10분이라 그보다 잘게 쓰지 않는다. */
const minute = z.number().int().min(0).max(1440).multipleOf(10, '시각은 10분 단위로 정해 주세요.')
const length = (min: number, max: number, name: string) =>
  z.number().int().min(min, `${name}은 ${min}분부터 정할 수 있어요.`).max(max, `${name}은 ${max}분까지 정할 수 있어요.`).multipleOf(10, `${name}은 10분 단위로 정해 주세요.`)
const won = (name: string) => z.number(`${name}을 숫자로 적어 주세요.`).int(`${name}은 원 단위로 적어 주세요.`).min(0).max(10_000_000, `${name}이 너무 커요.`)
const people = z.number().int().min(1, '한 명부터 정할 수 있어요.').max(200, '이백 명까지 정할 수 있어요.')
const itemId = z.string().min(1).max(40)

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
  /** 사진 위쪽 가운데의 색. 하늘 사진 위의 글자색을 정한다. */
  tone: z.string().regex(/^#[0-9a-f]{6}$/).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)
const scenes = z.array(z.object({ name: text(20, '이름'), text: text(120, '글'), image: imageSchema })).max(10, '열 장까지 넣을 수 있어요.')

/** 요금을 세는 방법. hour 는 쓰는 시간만큼 곱하고, use 는 한 번만 더한다. */
export const PER = { hour: '시간마다', use: '한 번' } as const

/** 함께 빌려주는 물건 하나. count 는 한 예약에 빌려줄 수 있는 개수다. 술은 넣지 않는다. */
export const gearSchema = z.object({
  id: itemId,
  name: text(20, '물건 이름'),
  text: optional(60),
  price: won('물건 요금'),
  per: z.enum(['hour', 'use']),
  count: z.number().int().min(1, '한 개부터 정할 수 있어요.').max(50, '쉰 개까지 정할 수 있어요.'),
  /** 정사각형 1:1 */
  image: imageSchema,
})

/**
 * 같은 자리에서 다른 날 찍은 노을 한 짝. 넓은 화면은 16:9, 휴대폰은 9:16.
 * 날짜를 바꾸면 겹쳐 넘기므로 난간과 식탁, 지평선의 자리가 같아야 한다.
 */
export const skySchema = z.object({
  id: itemId,
  name: text(20, '하늘 이름'),
  /** 이 사진을 쓰는 달. 비우면 다른 사진이 없는 달에만 쓴다. */
  months: z.array(z.number().int().min(1).max(12)).max(12),
  image: imageSchema,
  mobileImage: imageSchema,
})
const moment = z.object({ title: text(30, '제목'), text: text(120, '글'), image: imageSchema })

const weekHour = z
  // 닫는 시각은 24시(1440)까지다. 자정을 넘겨 여는 시간은 저장하지 않는다.
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요. 자정을 넘겨 열 수는 없어요.')

/** 루프탑 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const rooftopSchema = z
  .object({
    /** 지평선 위에 놓는 영어 이름. 로고 글자다. */
    name: text(14, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    hero: z.object({ title: text(40, '첫 화면 글'), text: optional(80) }),
    skies: z.array(skySchema).min(1, '하늘 사진을 하나 넘게 넣어 주세요.').max(24, '하늘 사진은 스물네 장까지 넣을 수 있어요.'),
    /** 하늘 사진과 시각 옆에 늘 적는 한 줄 */
    skyNote: text(120, '하늘 안내'),
    /** 빌린 시간의 처음, 해가 질 때, 어두워진 뒤. 시각은 날짜로 계산해 붙인다. */
    evening: z.object({ before: moment, sunset: moment, dark: moment }),
    gear: z.array(gearSchema).max(30, '물건은 서른 개까지 넣을 수 있어요.'),
    scenes,
    places: scenes,
    /** 홈 맨 아래, 어두워진 뒤의 옥상. 16:9 */
    night: imageSchema,
    /** 요금 아래에 적는 한 줄. 부가세를 넣은 값인지 적는다. */
    priceNote: optional(120),
    refunds: z.array(z.object({ when: text(30, '취소하는 때'), back: text(30, '돌려주는 돈') })).max(8),
    hours: z.object({
      week: z.array(weekHour).length(7),
      closures: z
        .array(
          z.object({
            day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
            name: text(20, '쉬는 까닭'),
          }),
        )
        .max(80),
    }),
    booking: z.object({
      step: length(10, 120, '시각 간격'),
      unit: length(10, 240, '이용 시간 단위'),
      before: length(0, 120, '준비 시간'),
      after: length(0, 120, '정리 시간'),
      lead: z.number().int().min(0).max(10080, '이레 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
    }),
    /** 날짜를 고르기 전에 보여 주는 세 가지. 기준은 운영하는 분이 정해 적는다. */
    rules: z.object({ rain: text(200, '비가 올 때'), sound: text(200, '소리'), fire: text(200, '불') }),
    /** 난간, 정원, 비상구처럼 안전에 관한 안내. 확인한 것만 적는다. */
    safety: guides(8),
    guides: guides(8),
    location: z.object({
      /** 해 지는 시각을 계산하는 자리. 시각을 한국 시각으로만 다루므로 한국 안의 값만 받는다. */
      latitude: z.number('위도를 숫자로 적어 주세요.').min(33, '한국 안의 위도(33~39)를 적어 주세요.').max(39, '한국 안의 위도(33~39)를 적어 주세요.'),
      longitude: z.number('경도를 숫자로 적어 주세요.').min(124, '한국 안의 경도(124~132)를 적어 주세요.').max(132, '한국 안의 경도(124~132)를 적어 주세요.'),
      address: text(100, '주소'), mapUrl: link, image: imageSchema, guides: guides(6),
    }),
    contact: z.object({ phone: text(20, '전화'), email: optional(80), owner: optional(20), businessNumber: optional(20) }),
  })
  .superRefine(({ gear, skies }, context) => {
    if (new Set(skies.map(({ id }) => id)).size !== skies.length) context.addIssue({ code: 'custom', path: ['skies'], message: '같은 하늘 사진이 두 번 들어 있어요.' })
    if (new Set(gear.map(({ id }) => id)).size !== gear.length) context.addIssue({ code: 'custom', path: ['gear'], message: '같은 물건이 두 번 들어 있어요.' })
  })

/** 공간 하나. 요금과 여는 시간, 인원은 표의 칸으로, 소개와 사진은 JSON 으로 저장한다. */
export const spaceSchema = z
  .object({
    name: text(20, '이름'),
    line: text(60, '한 줄 소개'),
    text: text(300, '소개'),
    /** 한 시간 요금. 토요일과 일요일은 weekendPrice 를 쓴다. */
    price: won('평일 요금'),
    weekendPrice: won('주말 요금'),
    basePeople: people,
    maxPeople: people,
    /** 기준 인원을 넘은 한 사람마다 한 번 더 받는 돈. 이용 시간과 상관없다. */
    extraPrice: won('인원 추가 요금'),
    minMinutes: length(10, 1440, '최소 이용 시간'),
    maxMinutes: length(10, 1440, '최대 이용 시간'),
    /** 3:2 */
    image: imageSchema,
    /** 면적, 정원, 난간 높이. 확인한 값만 적는다. */
    specs: z.array(z.object({ name: text(20, '이름'), value: text(40, '값') })).max(10),
    /** 요금에 들어 있는 것 */
    included: z.array(text(40, '들어 있는 것')).max(12, '열두 줄까지 적을 수 있어요.'),
    /** 일요일부터 토요일까지 여는 시간. 루프탑이 쉬는 날은 루프탑 정보에서 저절로 뺀다. */
    week: z.array(weekHour).length(7),
    active: z.boolean(),
  })
  .superRefine((space, context) => {
    if (space.basePeople > space.maxPeople) context.addIssue({ code: 'custom', path: ['maxPeople'], message: '최대 인원은 기준 인원보다 많아야 해요.' })
    if (space.minMinutes > space.maxMinutes) context.addIssue({ code: 'custom', path: ['maxMinutes'], message: '최대 이용 시간은 최소보다 길어야 해요.' })
  })

/** 예약할 때 더 묻는 것. 업종마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '이용 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

export const bookingSchema = z.object({
  spaceId: z.string().min(1).max(60),
  day: z.string().refine(isDay, '날짜를 골라 주세요.'),
  /** 시작하는 시각(0시부터 분) */
  start: minute,
  /** 쓰는 시간. 준비와 정리 시간은 넣지 않는다. */
  minutes: z.number().int().min(10).max(1440).multipleOf(10),
  people,
  /** 물건 id 와 개수 */
  gear: z.record(itemId, z.number().int().min(0).max(50)),
  /** 고객이 본 총액. 그 사이 요금이 바뀌었으면 받지 않고 다시 보여 준다. */
  total: z.number().int().min(0),
  name: text(20, '이름'),
  phone: phoneSchema,
  memo: optional(300),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}

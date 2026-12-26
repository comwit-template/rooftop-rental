import type { ImageAsset } from '@/lib/image'
import type { Gear, QuestionInput, Rooftop, Sky, SpaceInput } from '@/lib/rooftop'
import tones from './tones.json'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/rooftop/${name}.webp`, width, height, thumb: `/rooftop/${name}-s.webp` })
/** 가로 3:2. 공간과 모임 */
const wide = (name: string) => photo(name, 1536, 1024)
/** 세로 4:5. 식탁 정물 */
const tall = (name: string) => photo(name, 1120, 1400)
const at = (hour: number, minute = 0) => hour * 60 + minute

/** 같은 자리에서 찍은 하늘. 넓은 화면은 16:9, 휴대폰은 9:16. tones.json 은 시각이 놓이는 자리의 색이다. */
const sky = (id: string, name: string, months: number[]): Sky => {
  const toned = (file: string, width: number, height: number) => ({ ...photo(file, width, height), tone: (tones as Record<string, string>)[file] })
  return { id, name, months, image: toned(`sky-${id}`, 1664, 936), mobileImage: toned(`sky-${id}-m`, 936, 1664) }
}
const gear = (id: string, name: string, price: number, per: Gear['per'], count: number, text: string): Gear => ({ id, name, text, price, per, count, image: photo(`gear-${id}`, 640, 640) })

export const rooftop: Rooftop = {
  name: 'SUNDOWN',
  koreanName: '선다운',
  hero: { title: '해 지는 시각에 맞춰 빌리는 옥상', text: '일몰 시간대 대관이 가능한 날' },
  skies: [
    sky('clear', '맑은 하늘', [10, 11, 12, 1, 2]),
    sky('veil', '옅은 구름', [12, 1, 2, 3, 4]),
    sky('haze', '봄 연무', [3, 4, 5]),
    sky('ripple', '비늘구름', [5, 6, 7]),
    sky('tower', '늦은 여름 구름', [6, 7, 8, 9]),
    sky('ember', '늦가을 노을', [8, 9, 10, 11]),
  ],
  skyNote: '구름이나 언덕에 가리면 일몰 시각보다 일찍 해가 사라질 수 있습니다.',
  evening: {
    before: { title: '모임 준비', text: '식탁과 의자 12개는 기본입니다. 준비 시간도 대관 시간에 포함합니다.', image: tall('setting') },
    sunset: { title: '일몰', text: '노을 촬영은 해가 언덕 뒤로 넘어가기 전에 마치는 편이 좋습니다.', image: tall('touch') },
    dark: { title: '일몰 후', text: '식탁 조명과 담요, 전기 난로는 별도 요금으로 대여합니다.', image: tall('warm') },
  },
  gear: [
    gear('blanket', '담요 두 장', 6000, 'use', 8, '모직 담요 2장이 한 세트입니다. 사용 후 매번 세탁합니다.'),
    gear('heater', '전기 난로', 15000, 'use', 3, '옥상 전원에 연결하는 스탠드형 난로입니다.'),
    gear('lamp', '식탁 조명', 5000, 'use', 6, '식탁 위에 놓는 소형 무선 조명입니다.'),
    gear('speaker', '스피커', 10000, 'use', 1, '휴대폰에 연결해 사용합니다. 밤 9시까지 이용할 수 있습니다.'),
    gear('projector', '빔 프로젝터', 30000, 'use', 1, '해가 진 뒤 계단실 벽에 영상을 비출 수 있습니다.'),
    gear('chair', '접는 의자', 2000, 'use', 8, '기본 의자 12개 외에 추가로 대여할 수 있습니다.'),
  ],
  scenes: [
    { name: '저녁 모임', text: '음식을 가져오거나 배달로 주문할 수 있습니다.', image: wide('dinner') },
    { name: '촬영', text: '해 질 무렵에는 옆에서 빛이 들어옵니다.', image: wide('shoot') },
    { name: '둘이서', text: '두 분이 이용해도 기본 대관료는 같습니다.', image: wide('rail') },
  ],
  places: [
    { name: '아래층 실내', text: '비가 올 때 이용하는 공간으로, 식탁 크기는 옥상과 같습니다.', image: wide('indoor') },
    { name: '올라오는 계단', text: '엘리베이터는 5층까지 운행합니다. 옥상까지 한 층은 계단을 이용합니다.', image: wide('stairs') },
  ],
  night: photo('night', 1664, 936),
  priceNote: '부가세 포함 여부는 예약 전에 문의해 주세요.',
  refunds: [
    { when: '이용 7일 전까지', back: '전액 환불' },
    { when: '이용 3일 전까지', back: '50% 환불' },
    { when: '이용 2일 전부터', back: '환불 불가' },
  ],
  hours: {
    week: Array.from({ length: 7 }, (_, day) => ({ open: day !== 1, opensAt: at(12), closesAt: at(24) })),
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 60, unit: 60, before: 30, after: 30, lead: 180, months: 3 },
  rules: {
    rain: '실내로 옮기는 조건과 결정 시점은 예약 전에 문의해 주세요.',
    sound: '밤 9시부터는 스피커를 사용할 수 없습니다.',
    fire: '사용 가능 여부와 장소는 예약 전에 문의해 주세요.',
  },
  safety: [
    { title: '난간', text: '난간 높이와 이용 수칙은 사전 문의가 필요합니다.' },
    { title: '정원', text: '건물에서 허용하는 옥상 동시 이용 인원은 사전 문의가 필요합니다.' },
    { title: '바람', text: '강풍 시 난로·조명 사용과 대관 중단 기준은 사전 문의가 필요합니다.' },
    { title: '비상구와 소화기', text: '이용 전에 현장에서 대피 경로와 소화기 위치를 확인해 주세요.' },
  ],
  guides: [
    { title: '음식', text: '음식 반입과 배달이 가능합니다. 현장에서 음식과 술을 판매하지 않습니다.' },
    { title: '짐', text: '짐은 대관 시작 시각부터 들일 수 있습니다. 상을 차리는 시간도 대관 시간에 포함합니다.' },
    { title: '마칠 때', text: '쓰레기는 계단 앞에 모아 두시면 저희가 치웁니다. 자정까지 이용을 마쳐 주세요.' },
    { title: '시간 연장', text: '다음 예약이 없으면 영업 종료 전까지 1시간 단위로 연장할 수 있습니다. 연장은 전화로 요청해 주세요.' },
  ],
  location: {
    // 견본 위치는 서울 한가운데다. 주소를 바꾸면 이 두 값도 함께 바꿔야 해 지는 시각이 맞는다.
    latitude: 37.5665,
    longitude: 126.978,
    address: '○○시 ○○구 노을길 18, 옥상',
    mapUrl: '',
    image: wide('stairs'),
    guides: [
      { title: '지하철', text: '○○역 4번 출구에서 도보 약 6분' },
      { title: '차', text: '건물 앞에서는 짐만 내릴 수 있습니다. 주차는 길 건너 공영 주차장을 이용해 주세요.' },
      { title: '올라오기', text: '엘리베이터로 5층까지 오신 뒤 계단으로 한 층 올라오세요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '' },
}

/** 월요일은 쉰다. 공간마다 여는 시간이 다르면 여기서 나눈다. */
const week: SpaceInput['week'] = rooftop.hours.week.map((hour) => ({ ...hour }))

export const spaces: (SpaceInput & { slug: string })[] = [
  {
    slug: 'roof',
    name: '옥상',
    line: '긴 식탁 하나가 놓인 서향 옥상',
    text: '서쪽 언덕을 바라보며 식사하거나 촬영할 수 있습니다. 긴 식탁과 의자 12개, 접시와 물잔, 유리 용기에 담긴 초를 제공합니다.',
    price: 90000,
    weekendPrice: 120000,
    basePeople: 8,
    maxPeople: 16,
    extraPrice: 10000,
    minMinutes: 180,
    maxMinutes: 480,
    image: wide('roof'),
    specs: [
      { name: '면적', value: '사전 문의' },
      { name: '정원', value: '사전 문의' },
      { name: '난간 높이', value: '사전 문의' },
    ],
    included: ['긴 식탁과 의자 열두 개', '접시와 물잔', '유리 안에 든 초', '비 올 때 쓰는 실내'],
    week,
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'kind', label: '대관 목적', kind: 'choice', options: ['저녁 모임', '생일', '촬영', '회사 모임'], required: true },
  { id: 'setup', label: '가져올 장비나 큰 짐', kind: 'text', options: [], required: false },
]

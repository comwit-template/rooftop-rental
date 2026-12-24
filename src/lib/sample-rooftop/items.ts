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
  hero: { title: '해 지는 시각에 맞춰 빌리는 옥상', text: '불을 켜 두고 기다릴게요.' },
  skies: [
    sky('clear', '맑은 하늘', [10, 11, 12, 1, 2]),
    sky('veil', '옅은 구름', [12, 1, 2, 3, 4]),
    sky('haze', '봄 연무', [3, 4, 5]),
    sky('ripple', '비늘구름', [5, 6, 7]),
    sky('tower', '늦은 여름 구름', [6, 7, 8, 9]),
    sky('ember', '늦가을 노을', [8, 9, 10, 11]),
  ],
  skyNote: '하늘은 견본 사진이에요. 그날 날씨에 따라 달라요.',
  evening: {
    before: { title: '상을 차려요', text: '식탁과 의자는 놓여 있어요. 음식과 꽃만 가져오세요.', image: tall('setting') },
    sunset: { title: '해가 져요', text: '낮은 지붕들 너머 언덕 뒤로 넘어가요.', image: tall('touch') },
    dark: { title: '불을 켜요', text: '추우면 담요와 난로를 꺼내 쓰세요.', image: tall('warm') },
  },
  gear: [
    gear('blanket', '담요 두 장', 6000, 'use', 8, '두툼한 모직이에요. 쓸 때마다 빨아 두어요.'),
    gear('heater', '전기 난로', 15000, 'use', 3, '서 있는 난로예요. 전기는 옥상에서 이어 써요.'),
    gear('lamp', '식탁 조명', 5000, 'use', 6, '선 없이 켜는 작은 등이에요.'),
    gear('speaker', '스피커', 10000, 'use', 1, '휴대폰과 이어 써요.'),
    gear('projector', '빔 프로젝터', 30000, 'use', 1, '어두워진 뒤 계단실 벽에 비춰요.'),
    gear('chair', '접는 의자', 2000, 'use', 8, '놓여 있는 열두 개에 더 필요할 때 담으세요.'),
  ],
  scenes: [
    { name: '저녁 모임', text: '긴 식탁 하나에 다 같이 앉아요.', image: wide('dinner') },
    { name: '촬영', text: '해가 낮아지면 옆에서 빛이 들어요.', image: wide('shoot') },
    { name: '둘이서', text: '어두워진 뒤가 더 조용해요.', image: wide('rail') },
  ],
  places: [
    { name: '비 오는 날의 실내', text: '옥상 바로 아래층이에요. 같은 크기의 식탁이 놓여 있어요.', image: wide('indoor') },
    { name: '올라오는 계단', text: '엘리베이터에서 내려 한 층을 걸어 올라와요.', image: wide('stairs') },
  ],
  night: photo('night', 1664, 936),
  priceNote: '견본 요금이에요. 부가세를 넣은 값인지 여기에 적어요.',
  refunds: [
    { when: '이용 7일 전까지', back: '전액 (견본)' },
    { when: '이용 3일 전까지', back: '절반 (견본)' },
    { when: '그 뒤', back: '돌려드리지 않아요 (견본)' },
  ],
  hours: {
    week: Array.from({ length: 7 }, (_, day) => ({ open: day !== 1, opensAt: at(12), closesAt: at(24) })),
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 60, unit: 60, before: 30, after: 30, lead: 180, months: 3 },
  rules: {
    rain: '실내로 옮기는 기준과 언제 정하는지를 적는 자리예요.',
    sound: '밤 9시부터 스피커를 꺼요. (견본)',
    fire: '초와 난로를 어디까지 쓸 수 있는지 적는 자리예요.',
  },
  safety: [
    { title: '난간', text: '난간의 높이와 기대거나 물건을 올리지 않는 기준을 적는 자리예요.' },
    { title: '정원', text: '한 번에 올라올 수 있는 인원을 건물에서 확인해 적는 자리예요.' },
    { title: '바람', text: '바람이 셀 때 난로와 조명을 치우고 이용을 멈추는 기준을 적는 자리예요.' },
    { title: '비상구와 소화기', text: '내려가는 길과 소화기가 있는 곳을 적는 자리예요.' },
  ],
  guides: [
    { title: '음식', text: '가져오시거나 배달을 받으셔도 돼요. 저희는 음식과 술을 팔지 않아요.' },
    { title: '짐', text: '예약한 시각부터 들이실 수 있어요. 상을 차리는 시간까지 이용 시간에 넣어 주세요.' },
    { title: '마칠 때', text: '쓰레기는 계단 앞에 모아 두시면 저희가 치워요. 밤 12시를 넘겨서는 쓰실 수 없어요.' },
    { title: '늦게 끝날 때', text: '뒤에 예약이 없으면 닫는 시각까지 한 시간씩 늘릴 수 있어요. 전화로 말씀해 주세요.' },
  ],
  location: {
    // 견본 위치는 서울 한가운데다. 주소를 바꾸면 이 두 값도 함께 바꿔야 해 지는 시각이 맞는다.
    latitude: 37.5665,
    longitude: 126.978,
    address: '○○시 ○○구 노을길 18, 옥상 (견본 주소)',
    mapUrl: '',
    image: wide('stairs'),
    guides: [
      { title: '지하철', text: '○○역 4번 출구에서 걸어서 6분쯤 걸려요.' },
      { title: '차', text: '건물에는 짐을 내릴 자리만 있어요. 길 건너 공영 주차장을 써 주세요.' },
      { title: '올라오기', text: '엘리베이터로 5층까지 오신 뒤 계단으로 한 층 올라오세요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000' },
}

/** 월요일은 쉰다. 공간마다 여는 시간이 다르면 여기서 나눈다. */
const week: SpaceInput['week'] = rooftop.hours.week.map((hour) => ({ ...hour }))

export const spaces: (SpaceInput & { slug: string })[] = [
  {
    slug: 'roof',
    name: '옥상',
    line: '긴 식탁 하나가 놓인 서향 옥상',
    text: '난간 너머로 높은 건물이 없어서 해가 언덕 뒤로 넘어갈 때까지 보여요. 식탁과 의자, 초는 늘 놓여 있어요.',
    price: 90000,
    weekendPrice: 120000,
    basePeople: 8,
    maxPeople: 16,
    extraPrice: 10000,
    minMinutes: 180,
    maxMinutes: 480,
    image: wide('roof'),
    specs: [
      { name: '면적', value: '재서 적는 자리' },
      { name: '정원', value: '확인해 적는 자리' },
      { name: '난간 높이', value: '재서 적는 자리' },
    ],
    included: ['긴 식탁과 의자 열두 개', '접시와 물잔', '유리 안에 든 초', '비 올 때 쓰는 실내'],
    week,
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'kind', label: '무엇을 하세요?', kind: 'choice', options: ['저녁 모임', '생일', '촬영', '회사 모임'], required: true },
  { id: 'setup', label: '따로 가져오는 큰 짐이 있으면 적어 주세요', kind: 'text', options: [], required: false },
]

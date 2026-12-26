/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "선다운",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 루프탑 정보를 따른다. */
  wordmark: "SUNDOWN",
  title: "선다운 SUNDOWN | 해 지는 시각에 맞춰 빌리는 옥상",
  description: "날짜별 일몰 시각에 맞춰 루프탑 대관 시간을 추천합니다. 모임 인원과 대여 물품에 따른 총액을 확인할 수 있습니다.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;

import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import SunsetPage from "@/services/app/page/sunset";

export const metadata = buildMetadata({ title: "해 지는 시간", description: "날짜별 일몰 시각과 추천 대관 시간, 예약 가능 여부를 확인할 수 있습니다.", path: "/sunset" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <SunsetPage />
    </Suspense>
  );
}

import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import GuidePage from "@/services/app/page/guide";

export const metadata = buildMetadata({ title: "이용 안내", description: "비가 올 때, 소리를 줄이는 시각, 초와 난로를 쓰는 기준을 예약하기 전에 확인하세요.", path: "/guide" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <GuidePage />
    </Suspense>
  );
}

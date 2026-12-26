import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import GuidePage from "@/services/app/page/guide";

export const metadata = buildMetadata({ title: "이용 안내", description: "우천 시 이용 안내와 소음·화기 사용 수칙, 취소 시 환불 기준을 확인할 수 있습니다.", path: "/guide" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <GuidePage />
    </Suspense>
  );
}

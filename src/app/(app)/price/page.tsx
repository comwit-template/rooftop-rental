import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import PricePage from "@/services/app/page/price";

export const metadata = buildMetadata({ title: "인원과 요금", description: "평일·주말 대관료와 인원 추가 요금, 물품 대여료를 확인할 수 있습니다.", path: "/price" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <PricePage />
    </Suspense>
  );
}

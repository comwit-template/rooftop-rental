import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import PricePage from "@/services/app/page/price";

export const metadata = buildMetadata({ title: "인원과 요금", description: "인원을 바꾸면 총액이 바로 나와요. 한 시간 요금과 인원 추가 요금, 함께 빌리는 것을 보세요.", path: "/price" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <PricePage />
    </Suspense>
  );
}

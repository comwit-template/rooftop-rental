import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Reserve from "@/services/app/page/reserve";

export const metadata = buildMetadata({ title: "예약", description: "날짜를 고르면 해 지는 시각이 가운데 오는 세 시간을 먼저 권해요. 인원을 늘리면 총액이 바로 바뀌어요.", path: "/reserve" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Reserve />
    </Suspense>
  );
}

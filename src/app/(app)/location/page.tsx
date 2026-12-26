import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Location from "@/services/app/page/location";

export const metadata = buildMetadata({ title: "오시는 길", description: "대중교통과 주차, 옥상까지 올라오는 길을 안내합니다.", path: "/location" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Location />
    </Suspense>
  );
}

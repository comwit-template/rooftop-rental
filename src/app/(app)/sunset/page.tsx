import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import SunsetPage from "@/services/app/page/sunset";

export const metadata = buildMetadata({ title: "해 지는 시간", description: "날짜마다 해 지는 시각을 계산해 보여 드려요. 날짜를 옮기면 그 시각에 맞춘 세 시간이 비어 있는지 나와요.", path: "/sunset" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <SunsetPage />
    </Suspense>
  );
}

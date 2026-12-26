import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import SpacePage from "@/services/app/page/space";

export const metadata = buildMetadata({ title: "공간", description: "서향 옥상과 아래층 실내 공간, 대관 인원과 기본 비품을 소개합니다.", path: "/space" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <SpacePage />
    </Suspense>
  );
}

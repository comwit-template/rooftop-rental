import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import SpacePage from "@/services/app/page/space";

export const metadata = buildMetadata({ title: "공간", description: "긴 식탁이 놓인 서향 옥상과 비 오는 날 쓰는 실내, 들어 있는 것과 인원을 보세요.", path: "/space" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <SpacePage />
    </Suspense>
  );
}

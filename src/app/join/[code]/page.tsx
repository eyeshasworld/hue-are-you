import type { Metadata } from "next";
import { Suspense } from "react";
import { DeskPage } from "@/features/group-palettes/DeskPage";
import { JoinGroup } from "@/features/group-palettes/JoinGroup";

export const metadata: Metadata = { title: "Join a group" };

async function Join({ params }: { params: PageProps<"/join/[code]">["params"] }) {
  const { code } = await params;
  return <JoinGroup code={code} />;
}

export default function JoinRoute({ params }: PageProps<"/join/[code]">) {
  return (
    <DeskPage>
      <Suspense fallback={null}>
        <Join params={params} />
      </Suspense>
    </DeskPage>
  );
}

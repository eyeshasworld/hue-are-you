import type { Metadata } from "next";
import { Suspense } from "react";
import { DeskPage } from "@/features/group-palettes/DeskPage";
import { GroupPage } from "@/features/group-palettes/GroupPage";

export const metadata: Metadata = { title: "Group palette" };

async function Group({ params }: { params: PageProps<"/groups/[id]">["params"] }) {
  const { id } = await params;
  return <GroupPage id={id} />;
}

export default function GroupRoute({ params }: PageProps<"/groups/[id]">) {
  return (
    <DeskPage>
      <Suspense fallback={null}>
        <Group params={params} />
      </Suspense>
    </DeskPage>
  );
}

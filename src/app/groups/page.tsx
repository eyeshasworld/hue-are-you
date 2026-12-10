import type { Metadata } from "next";
import { DeskPage } from "@/features/group-palettes/DeskPage";
import { GroupsShelf } from "@/features/group-palettes/GroupsShelf";

export const metadata: Metadata = { title: "My groups" };

export default function GroupsPage() {
  return (
    <DeskPage>
      <GroupsShelf />
    </DeskPage>
  );
}

import type { Metadata } from "next";
import { DeskPage } from "@/features/group-palettes/DeskPage";
import { CreateGroup } from "@/features/group-palettes/CreateGroup";

export const metadata: Metadata = { title: "Start a group" };

export default function NewGroupPage() {
  return (
    <DeskPage>
      <CreateGroup />
    </DeskPage>
  );
}

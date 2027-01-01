import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AppShell from "@/components/AppShell";
import ProgramWorkspace from "@/components/program/ProgramWorkspace";

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  const { id } = await params;

  return (
    <AppShell user={user}>
      <ProgramWorkspace programId={id} />
    </AppShell>
  );
}

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AppShell from "@/components/AppShell";
import UsersClient from "@/components/UsersClient";

export default async function UsersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!user.isAdmin) {
    redirect("/");
  }

  return (
    <AppShell user={user}>
      <UsersClient currentUserId={user.id} />
    </AppShell>
  );
}

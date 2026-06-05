import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app/Sidebar";
import { AppTopbar } from "@/components/app/Topbar";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const displayName = profile?.name || user.email?.split("@")[0] || "User";
  const initials = displayName.slice(0, 2).toUpperCase();
  const plan = (profile?.plan || "free").toUpperCase();
  const email = user.email || "";

  return (
    <div className="min-h-screen flex bg-neutral-50">
      <AppSidebar
        plan={plan}
        email={email}
        displayName={displayName}
        initials={initials}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <AppTopbar displayName={displayName} initials={initials} plan={plan} email={email} />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

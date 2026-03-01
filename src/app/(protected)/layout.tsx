import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CVProvider } from "@/lib/context";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in");

  return <CVProvider>{children}</CVProvider>;
}

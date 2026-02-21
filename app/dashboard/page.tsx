import { createClient } from "@/lib/supabase/server";
import DashboardClient from "./DashboardClient";
import { redirect } from "next/navigation";
export default async function DashboardPage() {
	const supabase = await createClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();

	if (!user) redirect("/auth/signin");

	// RLS handles user_id check
	const { data: spaces } = await supabase.from("spaces").select("*");

	return <DashboardClient initialSpaces={spaces || []} />;
}

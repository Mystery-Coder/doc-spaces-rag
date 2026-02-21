import { createServerSidePublishableClient } from "@/lib/supabase/server";
import DashboardClient from "./DashboardClient";
import { redirect } from "next/navigation";
export default async function DashboardPage() {
	const supabase = await createServerSidePublishableClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();

	if (!user) redirect("/auth/signin");

	// RLS handles user_id check
	const { data: spaces, error } = await supabase.from("spaces").select("*");
	if (error) {
		console.log(error);
	}

	return <DashboardClient initialSpaces={spaces || []} />;
}

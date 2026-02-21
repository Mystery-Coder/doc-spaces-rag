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
	const { data: spaces, error } = await supabase.from("spaces").select("*");
	if (error) {
		console.log(error);
	}

	if (spaces) {
		for (let space of spaces) {
			const { data: spacesDocs } = await supabase
				.from("documents")
				.select("space_id");
			console.log(spacesDocs);
			for (let doc in spacesDocs) {
				console.log(doc["space_id"]);
			}
		}
	}
	return <DashboardClient initialSpaces={spaces || []} />;
}

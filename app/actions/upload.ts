"use server";

import { createClient } from "@/lib/supabase/server";

export async function uploadDoc(formData: FormData) {
	console.log(formData);

	const supabase = await createClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();

	const space_id = formData.get("spaceId") as string;
	const file = formData.get("file") as File;

	const { data: document, error: dbError } = await supabase
		.from("documents")
		.upsert({
			user_id: user?.id,
			space_id,
			document_name: file.name,
		})
		.select("id");

	if (dbError) throw new Error(dbError.message);
	const docId = document[0].id;
	const storagePath = `${user?.id}/${space_id}/${docId}.pdf`;

	const { error: storageError } = await supabase.storage
		.from("Documents RAG")
		.upload(storagePath, file, { upsert: true });

	if (storageError) throw new Error(storageError.message);

	const { error: dbError2 } = await supabase
		.from("documents")
		.update({
			path: `${user?.id}/${space_id}/${docId}.pdf`,
		})
		.eq("id", docId);

	if (dbError2) throw new Error(dbError2.message);
}

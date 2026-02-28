"use server";

import { createServerSidePublishableClient } from "@/lib/supabase/server";

export async function uploadDoc(formData: FormData) {
	const supabase = await createServerSidePublishableClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();

	const space_id = formData.get("spaceId") as string;
	const file = formData.get("file") as File;

	// Upsert operation to get the document ID after insert
	const { data: document, error: dbError } = await supabase
		.from("documents")
		.upsert({
			user_id: user?.id,
			space_id,
			document_name: file.name,
			processed: "processing",
		})
		.select("id");

	if (dbError) throw new Error(dbError.message);
	const docId = document[0].id;
	const storagePath = `${user?.id}/${space_id}/${docId}.pdf`;

	const { error: storageError } = await supabase.storage
		.from("Documents RAG")
		.upload(storagePath, file, {
			upsert: true,
			contentType: "application/pdf",
		});

	if (storageError) throw new Error(storageError.message);

	const { error: dbError2 } = await supabase
		.from("documents")
		.update({
			path: `${user?.id}/${space_id}/${docId}.pdf`,
		})
		.eq("id", docId);

	if (dbError2) throw new Error(dbError2.message);
	if (user) {
		// Get the user's access token to authenticate the edge function call
		const {
			data: { session },
		} = await supabase.auth.getSession();
		const accessToken = session?.access_token;

		if (!accessToken)
			throw new Error("No active session to invoke edge function");

		// Fire-and-forget: invoke the Edge Function asynchronously
		const edgeFunctionUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/index-uploaded-doc`;
		fetch(edgeFunctionUrl, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${accessToken}`,
			},
			body: JSON.stringify({
				userID: user.id,
				spaceID: space_id,
				documentID: docId,
			}),
		}).catch((err) =>
			console.error("Edge function invocation failed:", err),
		);
	}
}

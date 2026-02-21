"use server";

import { createServerSidePublishableClient } from "@/lib/supabase/server";
import { createClient } from "@supabase/supabase-js";

// import { getPath, getData } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";

// PDFParse.setWorker(getData());
// path is user_id/space_id/doc_id.pdf
export async function uploadDoc(formData: FormData) {
	const supabase = await createServerSidePublishableClient();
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
	if (user) {
		indexUploadedDoc(user.id, space_id, docId);
	}
}

async function indexUploadedDoc(
	userID: string,
	spaceID: string,
	documentID: string,
) {
	// use SUPABASE_SECRET_KEY here

	const supabaseSecretClient = createClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL!,
		process.env.SUPABASE_SECRET_KEY!,
	);

	// const {data: {space_id, user_id}} = await supabaseSecretClient.from("documents").select("space_id, user_id").eq("id", documentID)

	const { data: documentPDF, error } = await supabaseSecretClient.storage
		.from("Documents RAG")
		.download(`${userID}/${spaceID}/${documentID}.pdf`);

	if (error || !documentPDF) {
		throw new Error(error.message);
	}
	const bufferDocumentPDF = await documentPDF.arrayBuffer();
	const parser = new PDFParse({
		data: bufferDocumentPDF,
	});

	const res = await parser.getText({ first: 1 });
	console.log(res.text);

	await parser.destroy();
}

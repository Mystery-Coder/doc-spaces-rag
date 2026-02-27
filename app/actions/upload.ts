"use server";

import { createServerSidePublishableClient } from "@/lib/supabase/server";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
// import { getPath, getData } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";
import { Database } from "@/lib/supabase/supabase";

// PDFParse.setWorker(getData());
// path is user_id/space_id/doc_id.pdf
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

	const supabaseSecretClient = createClient<Database>(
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

	const textRes = await parser.getText({ parsePageInfo: true });
	// const imageRes = await parser.getImage({});

	const dataToEmbed = textRes.pages;
	// dataToEmbed is [ {text: "...", num: "..."}, ... ]

	// TODO: OCR for the largest image of the page
	// for (let page of imageRes.pages) {
	// 	if(page.images.length > 0) {

	// 		let largestImage = page.images[0]

	// 		for(let image of page.images) {
	// 			if((image.width*image.height) > (largestImage.width*largestImage.height)) {
	// 				largestImage = image
	// 			}
	// 		}

	// 	}
	// }
	const ai = new GoogleGenAI({});
	const texts = dataToEmbed.map((data) => data.text);

	const embedResponse = await ai.models.embedContent({
		model: "gemini-embedding-001",
		contents: texts,

		config: {
			taskType: "SEMANTIC_SIMILARITY",
			outputDimensionality: 512,
		},
	});
	console.log("Got embeddings");
	const embeddings = embedResponse.embeddings?.map((e) => e.values);
	if (!embeddings) {
		throw new Error();
	}
	// const chunks: Tables<"chunks">[] = []
	const chunks = [];
	for (const [idx, page] of dataToEmbed.entries()) {
		chunks.push({
			content: page.text,
			document_id: documentID,
			embedding: JSON.stringify(embeddings[idx]!),
			page_no: page.num,
			space_id: spaceID,
			user_id: userID,
		});
	}
	console.log("created chunks");

	await supabaseSecretClient.from("chunks").insert(chunks);

	await supabaseSecretClient
		.from("documents")
		.update({
			processed: "processed",
		})
		.eq("id", documentID);
	console.log("inserted chunks");

	await parser.destroy();
}

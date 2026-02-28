// @ts-nocheck

// Supabase Edge Function -> index-uploaded-doc
// Takes a document ID, user ID, space ID to embed the pages as 512-D vectors
// using Google Gemini (gemini-embedding-001, 512-D, SEMANTIC_SIMILARITY).
//
// Auth: validates the Bearer JWT via supabaseSecretClient.auth.getUser().
// Cross-checks jwt user.id === userID from body to prevent cross-user indexing.
//
// Pipeline:
//   1. Download PDF from Supabase Storage: {userID}/{spaceID}/{documentID}.pdf
//   2. Extract per-page text with unpdf
//   3. Batch-embed all non-empty pages via Gemini
//   4. Insert page chunks into the `chunks` table
//   5. Mark `documents.processed` = "processed"
//
// Failure handling (documents.processed = "failed"):
//   - Missing / invalid Authorization header
//   - JWT fails validation (expired, tampered)
//   - userID in body doesn't match authenticated user (403)
//   - PDF download error
//   - Text extraction throws
//   - PDF has no extractable text
//   - Gemini embedding call throws or returns wrong number of embeddings
//   - Supabase chunks insert error
//   - documents status update error
//
// The only case that does NOT mark failed is a malformed JSON body,
// since there is no documentID to update.

import { createClient } from "npm:@supabase/supabase-js@2";
import { GoogleGenAI } from "npm:@google/genai";
import { extractText } from "npm:unpdf";

const corsHeaders = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Headers":
		"authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
	if (req.method === "OPTIONS") {
		return new Response("ok", { headers: corsHeaders });
	}

	const supabaseSecretClient = createClient(
		Deno.env.get("SUPABASE_URL")!,
		Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
	);

	const fail = async (message: string, status = 500, docID?: string) => {
		console.error("[index-document] Error:", message);
		if (docID) {
			await supabaseSecretClient
				.from("documents")
				.update({ processed: "failed" })
				.eq("id", docID)
				.then(({ error }) => {
					if (error)
						console.error(
							"[index-document] Failed to mark doc as failed:",
							error.message,
						);
				});
		}
		return new Response(JSON.stringify({ error: message }), {
			status,
			headers: { ...corsHeaders, "Content-Type": "application/json" },
		});
	};

	let body: { userID: string; spaceID: string; documentID: string };
	try {
		body = await req.json();
	} catch {
		return new Response(JSON.stringify({ error: "Invalid request body" }), {
			status: 400,
			headers: { ...corsHeaders, "Content-Type": "application/json" },
		});
	}
	const { userID, spaceID, documentID } = body;

	const authHeader = req.headers.get("Authorization");
	if (!authHeader?.startsWith("Bearer ")) {
		return await fail("Missing authorization header", 401, documentID);
	}
	const jwt = authHeader.replace("Bearer ", "");

	const {
		data: { user },
		error: authError,
	} = await supabaseSecretClient.auth.getUser(jwt);
	if (authError || !user) {
		return await fail("Unauthorized", 401, documentID);
	}

	if (user.id !== userID) {
		return await fail("Forbidden", 403, documentID);
	}

	const { data: documentPDF, error: downloadError } =
		await supabaseSecretClient.storage
			.from("Documents RAG")
			.download(`${userID}/${spaceID}/${documentID}.pdf`);

	if (downloadError || !documentPDF) {
		return await fail(
			`Failed to download PDF: ${downloadError?.message ?? "unknown"}`,
			500,
			documentID,
		);
	}

	let textRes;
	try {
		const bufferDocumentPDF = await documentPDF.arrayBuffer();
		textRes = await extractText(new Uint8Array(bufferDocumentPDF));
	} catch (e) {
		return await fail(
			`Failed to extract text from PDF: ${(e as Error).message}`,
			500,
			documentID,
		);
	}

	const dataToEmbed: { text: string; pageNumber: number }[] = [];
	for (const [idx, text] of textRes.text.entries()) {
		if (text !== "") {
			dataToEmbed.push({ text, pageNumber: idx + 1 });
		}
	}

	if (dataToEmbed.length === 0) {
		return await fail("No extractable text found in PDF", 500, documentID);
	}

	let embeddings: (number[] | undefined)[];
	try {
		const ai = new GoogleGenAI({
			apiKey: Deno.env.get("GEMINI_API_KEY"),
		});
		const texts = dataToEmbed.map((d) => d.text);
		const embedResponse = await ai.models.embedContent({
			model: "gemini-embedding-001",
			contents: texts,
			config: {
				taskType: "SEMANTIC_SIMILARITY",
				outputDimensionality: 512,
			},
		});
		embeddings = embedResponse.embeddings?.map((e) => e.values) ?? [];
	} catch (e) {
		return await fail(
			`Embedding failed: ${(e as Error).message}`,
			500,
			documentID,
		);
	}

	if (!embeddings || embeddings.length !== dataToEmbed.length) {
		return await fail(
			"Embeddings response is missing or incomplete",
			500,
			documentID,
		);
	}

	const chunks = dataToEmbed.map((page, idx) => ({
		content: page.text,
		document_id: documentID,
		embedding: JSON.stringify(embeddings[idx]),
		page_no: page.pageNumber,
		space_id: spaceID,
		user_id: userID,
	}));

	const { error: insertError } = await supabaseSecretClient
		.from("chunks")
		.insert(chunks);

	if (insertError) {
		return await fail(
			`Failed to insert chunks: ${insertError.message}`,
			500,
			documentID,
		);
	}

	const { error: updateError } = await supabaseSecretClient
		.from("documents")
		.update({ processed: "processed" })
		.eq("id", documentID);

	if (updateError) {
		return await fail(
			`Failed to update document status: ${updateError.message}`,
			500,
			documentID,
		);
	}

	return new Response(JSON.stringify({ success: true }), {
		headers: { ...corsHeaders, "Content-Type": "application/json" },
	});
});

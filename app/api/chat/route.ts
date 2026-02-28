import { NextRequest } from "next/server";
import { createServerSidePublishableClient } from "@/lib/supabase/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: NextRequest) {
	const {
		query,
		spaceId,
		model = "gemini-3-flash-preview",
	} = await req.json();

	const supabase = await createServerSidePublishableClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();
	if (!user) return new Response("Unauthorized", { status: 401 });

	const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

	const embedRes = await ai.models.embedContent({
		model: "gemini-embedding-001",
		contents: [query],
		config: {
			taskType: "SEMANTIC_SIMILARITY",
			outputDimensionality: 512,
		},
	});

	const queryEmbedding = embedRes.embeddings?.[0]?.values;
	if (!queryEmbedding)
		return new Response("Embedding failed", { status: 500 });

	const { data: chunks, error } = await supabase.rpc("match_chunks", {
		query_embedding: JSON.stringify(queryEmbedding),
		match_threshold: 0.5,
		match_count: 5,
		p_space_id: spaceId,
	});

	if (error) return new Response(error.message, { status: 500 });

	const context = (
		(chunks ?? []) as {
			content: string;
			page_no: number;
			file_name: string;
		}[]
	)
		.map((c) => `[${c.file_name} — Page ${c.page_no}]\n${c.content}`)
		.join("\n\n---\n\n");

	const prompt = context
		? `You are a helpful assistant. Answer the user's question using only the document context below and 		
		cite the doc and page number. If the answer isn't in the context, say so and answer 
		with your own available knowledge.
		Context:
		${context}
		Question: ${query}`
		: `You are a helpful assistant. No relevant document context was found. Let the user know that tehre wasnt document context and answer 
		with your own available knowledge.\n\nQuestion: ${query}`;

	const stream = new ReadableStream({
		async start(controller) {
			const encoder = new TextEncoder();
			try {
				const result = await ai.models.generateContentStream({
					model,
					contents: prompt,
				});
				for await (const chunk of result) {
					const text = chunk.text ?? "";
					if (text) controller.enqueue(encoder.encode(text));
				}
			} catch (e) {
				controller.error(e);
			} finally {
				controller.close();
			}
		},
	});

	return new Response(stream, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}

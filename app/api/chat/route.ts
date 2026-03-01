import { NextRequest } from "next/server";
import { createServerSidePublishableClient } from "@/lib/supabase/server";
import { GoogleGenAI } from "@google/genai";
import { OpenRouter } from "@openrouter/sdk";

export const AVAILABLE_MODELS = [
	{
		id: "qwen/qwen3-vl-235b-a22b-thinking",
		label: "Qwen 3 VL 235B Thinking",
	},
	{ id: "qwen/qwen3-vl-30b-a3b-thinking", label: "Qwen 3 VL 30B Thinking" },
	{ id: "deepseek/deepseek-v3.2", label: "DeepSeek V3.2" },
	{ id: "openai/gpt-120b", label: "GPT-120B" },
	{ id: "x-ai/grok-4.1-fast", label: "Grok 4.1 Fast" },
	{ id: "meta-llama/llama-3.3-70b-instruct:free", label: "Llama 3.3 70B" },
] as const;

export type ModelId = (typeof AVAILABLE_MODELS)[number]["id"];

const VALID_MODEL_IDS = new Set<string>(AVAILABLE_MODELS.map((m) => m.id));

export async function POST(req: NextRequest) {
	const { query, spaceId, model = AVAILABLE_MODELS[0].id } = await req.json();

	if (!VALID_MODEL_IDS.has(model))
		return new Response("Invalid model", { status: 400 });

	const supabase = await createServerSidePublishableClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();
	if (!user) return new Response("Unauthorized", { status: 401 });

	const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
	const openrouter = new OpenRouter({
		apiKey: process.env.OPENROUTER_API_KEY!,
	});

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
		cite the doc and page number as [<DOC NAME> - <PAGE NUMBER>]. If the answer isn't in the context, say so and answer 
		with your own available knowledge.
		Context:
		${context}
		Question: ${query}`
		: `You are a helpful assistant. No relevant document context was found. Let the user know that there wasnt document context and answer 
		with your own available knowledge.\n\nQuestion: ${query}`;

	const stream = new ReadableStream({
		async start(controller) {
			const encoder = new TextEncoder();
			try {
				const completion = await openrouter.chat.send({
					chatGenerationParams: {
						model,
						messages: [{ role: "user", content: prompt }],
						stream: true,
					},
				});
				for await (const chunk of completion) {
					const text = chunk.choices?.[0]?.delta?.content ?? "";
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

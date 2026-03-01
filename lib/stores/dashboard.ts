import { create } from "zustand";
import { createPublishableBrowserClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/supabase/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

type Space = Tables<"spaces">;
type Document = Tables<"documents">;
type Message = { role: "user" | "assistant"; content: string };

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

interface DashboardState {
	// Spaces
	spaces: Space[];
	selectedSpaceId: string | null;
	dialogOpen: boolean;
	newSpaceName: string;
	creating: boolean;

	// Documents
	documents: Document[];
	docsLoading: boolean;

	// Upload
	selectedFile: File | null;

	// Chat
	messages: Message[];
	chatInput: string;
	chatLoading: boolean;
	selectedModel: ModelId;

	// Actions – Spaces
	setSelectedSpaceId: (id: string | null) => void;
	setDialogOpen: (open: boolean) => void;
	setNewSpaceName: (name: string) => void;
	refetchSpaces: () => Promise<void>;
	createSpace: () => Promise<void>;

	// Realtime
	_realtimeChannel: RealtimeChannel | null;

	// Actions – Documents
	fetchDocuments: (spaceId: string) => Promise<void>;
	subscribeToDocuments: (spaceId: string) => Promise<void>;
	unsubscribeDocuments: () => Promise<void>;

	// Actions – Upload
	setSelectedFile: (file: File | null) => void;

	// Actions – Chat
	setChatInput: (input: string) => void;
	setSelectedModel: (model: ModelId) => void;
	sendMessage: () => Promise<void>;
	clearMessages: () => void;

	// Hydrate
	hydrate: (spaces: Space[]) => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
	// ── Spaces ──────────────────────────────────────────
	spaces: [],
	selectedSpaceId: null,
	dialogOpen: false,
	newSpaceName: "",
	creating: false,

	setSelectedSpaceId: (id) => {
		get().unsubscribeDocuments();
		set({ selectedSpaceId: id, messages: [], chatInput: "" });
		if (id) {
			get().fetchDocuments(id); // subscription is managed inside fetchDocuments
		} else {
			set({ documents: [], docsLoading: false });
		}
	},

	setDialogOpen: (open) => set({ dialogOpen: open }),
	setNewSpaceName: (name) => set({ newSpaceName: name }),

	refetchSpaces: async () => {
		const supabase = createPublishableBrowserClient();
		const { data } = await supabase
			.from("spaces")
			.select("*")
			.order("created_at", { ascending: true });
		if (data) set({ spaces: data });
	},

	createSpace: async () => {
		const name = get().newSpaceName.trim();
		if (!name) return;
		set({ creating: true });
		try {
			const supabase = createPublishableBrowserClient();
			const { data, error } = await supabase
				.from("spaces")
				.insert({ name })
				.select()
				.single();
			if (!error && data) {
				await get().refetchSpaces();
				get().setSelectedSpaceId(data.id);
			}
		} catch (e) {
			console.error(e);
		} finally {
			set({ creating: false, newSpaceName: "", dialogOpen: false });
		}
	},

	// ── Documents ───────────────────────────────────────
	documents: [],
	docsLoading: false,
	_realtimeChannel: null,

	fetchDocuments: async (spaceId) => {
		set({ docsLoading: true, messages: [] });
		const supabase = createPublishableBrowserClient();
		const { data } = await supabase
			.from("documents")
			.select("*")
			.eq("space_id", spaceId);
		const docs = data ?? [];
		set({ documents: docs, docsLoading: false });
		// Only open a realtime channel if there are docs still processing,
		// so chat unlocks automatically when indexing finishes.
		await get().unsubscribeDocuments();
		if (docs.some((d) => d.processed === "processing")) {
			get().subscribeToDocuments(spaceId);
		}
	},

	subscribeToDocuments: (spaceId) => {
		return new Promise((resolve) => {
			const supabase = createPublishableBrowserClient();
			const channel = supabase
				.channel(`documents:${spaceId}`)
				.on(
					"postgres_changes",
					{
						event: "UPDATE",
						schema: "public",
						table: "documents",
						filter: `space_id=eq.${spaceId}`,
					},
					async () => {
						// Re-fetch on any update — simple and race-free.
						// fetchDocuments will close the channel itself if nothing
						// is processing anymore.
						const supabase = createPublishableBrowserClient();
						const { data } = await supabase
							.from("documents")
							.select("*")
							.eq("space_id", spaceId);
						const docs = data ?? [];
						set({ documents: docs });
						if (
							docs.some((d) => d.processed === "processing") ===
							false
						) {
							get().unsubscribeDocuments();
						}
					},
				)
				.subscribe((status) => {
					if (status === "SUBSCRIBED") resolve();
				});
			set({ _realtimeChannel: channel });
		});
	},

	unsubscribeDocuments: async () => {
		const channel = get()._realtimeChannel;
		if (channel) {
			const supabase = createPublishableBrowserClient();
			await supabase.removeChannel(channel);
			set({ _realtimeChannel: null });
		}
	},

	// ── Upload ──────────────────────────────────────────
	selectedFile: null,
	setSelectedFile: (file) => set({ selectedFile: file }),

	// ── Chat ────────────────────────────────────────────
	messages: [],
	chatInput: "",
	chatLoading: false,
	selectedModel: AVAILABLE_MODELS[0].id,

	setChatInput: (input) => set({ chatInput: input }),
	setSelectedModel: (model) => set({ selectedModel: model }),
	clearMessages: () => set({ messages: [] }),

	sendMessage: async () => {
		const { chatInput, chatLoading, selectedSpaceId, selectedModel } =
			get();
		const content = chatInput.trim();
		if (!content || chatLoading || !selectedSpaceId) return;

		set((s) => ({
			chatInput: "",
			chatLoading: true,
			messages: [...s.messages, { role: "user" as const, content }],
		}));

		try {
			const response = await fetch("/api/chat", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					query: content,
					spaceId: selectedSpaceId,
					model: selectedModel,
				}),
			});

			if (!response.ok) throw new Error(await response.text());
			if (!response.body) throw new Error("No response body");

			// Add an empty assistant message to stream into
			set((s) => ({
				messages: [
					...s.messages,
					{ role: "assistant" as const, content: "" },
				],
			}));

			const reader = response.body.getReader();
			const decoder = new TextDecoder();

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;
				const chunk = decoder.decode(value, { stream: true });
				set((s) => {
					const msgs = [...s.messages];
					const last = msgs[msgs.length - 1];
					msgs[msgs.length - 1] = {
						...last,
						content: last.content + chunk,
					};
					return { messages: msgs };
				});
			}
		} catch (e) {
			console.error(e);
			set((s) => ({
				messages: [
					...s.messages,
					{
						role: "assistant" as const,
						content: "Something went wrong. Please try again.",
					},
				],
			}));
		} finally {
			set({ chatLoading: false });
		}
	},

	// ── Hydrate ─────────────────────────────────────────
	hydrate: (spaces) => {
		const firstId = spaces[0]?.id ?? null;
		set({ spaces, selectedSpaceId: firstId });
		if (firstId) {
			get().fetchDocuments(firstId); // subscription is managed inside fetchDocuments
		}
	},
}));

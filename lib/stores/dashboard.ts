import { create } from "zustand";
import { createPublishableBrowserClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/supabase/supabase";

type Space = Tables<"spaces">;
type Document = Tables<"documents">;
type Message = { role: "user" | "assistant"; content: string };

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

	// Actions – Spaces
	setSelectedSpaceId: (id: string | null) => void;
	setDialogOpen: (open: boolean) => void;
	setNewSpaceName: (name: string) => void;
	refetchSpaces: () => Promise<void>;
	createSpace: () => Promise<void>;

	// Actions – Documents
	fetchDocuments: (spaceId: string) => Promise<void>;

	// Actions – Upload
	setSelectedFile: (file: File | null) => void;

	// Actions – Chat
	setChatInput: (input: string) => void;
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
		set({ selectedSpaceId: id, messages: [], chatInput: "" });
		if (id) get().fetchDocuments(id);
		else set({ documents: [], docsLoading: false });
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

	fetchDocuments: async (spaceId) => {
		set({ docsLoading: true, messages: [] });
		const supabase = createPublishableBrowserClient();
		const { data } = await supabase
			.from("documents")
			.select("*")
			.eq("space_id", spaceId);
		set({ documents: data ?? [], docsLoading: false });
	},

	// ── Upload ──────────────────────────────────────────
	selectedFile: null,
	setSelectedFile: (file) => set({ selectedFile: file }),

	// ── Chat ────────────────────────────────────────────
	messages: [],
	chatInput: "",
	chatLoading: false,

	setChatInput: (input) => set({ chatInput: input }),
	clearMessages: () => set({ messages: [] }),

	sendMessage: async () => {
		const { chatInput, chatLoading } = get();
		const content = chatInput.trim();
		if (!content || chatLoading) return;

		set((s) => ({
			chatInput: "",
			chatLoading: true,
			messages: [...s.messages, { role: "user" as const, content }],
		}));

		try {
			// TODO: call RAG API endpoint with selectedSpaceId + content
			set((s) => ({
				messages: [
					...s.messages,
					{
						role: "assistant" as const,
						content: "(RAG response coming soon)",
					},
				],
			}));
		} catch (e) {
			console.error(e);
		} finally {
			set({ chatLoading: false });
		}
	},

	// ── Hydrate ─────────────────────────────────────────
	hydrate: (spaces) => {
		const firstId = spaces[0]?.id ?? null;
		set({ spaces, selectedSpaceId: firstId });
		if (firstId) get().fetchDocuments(firstId);
	},
}));

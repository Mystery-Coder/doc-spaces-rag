"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import {
	Box,
	Button,
	Dialog,
	Flex,
	IconButton,
	ScrollArea,
	Spinner,
	Text,
	TextArea,
	TextField,
} from "@radix-ui/themes";
import { useAuthStore } from "@/lib/stores/auth";
import { signOut } from "@/app/actions/auth";
import type { Tables } from "@/lib/supabase/supabase";
import { createPublishableBrowserClient } from "@/lib/supabase/client";

type Space = Tables<"spaces">;
type Document = Tables<"documents">;
import { uploadDoc } from "@/app/actions/upload";

interface DashboardProps {
	initialSpaces: Tables<"spaces">[];
}

export default function DashboardClient({ initialSpaces }: DashboardProps) {
	const router = useRouter();
	const { user, loading } = useAuthStore();

	const [spaces, setSpaces] = useState<Space[]>(initialSpaces);
	const [selectedSpaceId, setSelectedSpaceId] = useState<string | null>(
		initialSpaces[0]?.id ?? null,
	);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [newSpaceName, setNewSpaceName] = useState("");
	const [creating, setCreating] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	const fileInputRef = useRef<HTMLInputElement>(null);
	const formRef = useRef<HTMLFormElement>(null);
	const [selectedFile, setSelectedFile] = useState<File | null>(null);

	// Documents for the selected space
	const [documents, setDocuments] = useState<Document[]>([]);
	const [docsLoading, setDocsLoading] = useState(false);

	// Chat state
	const [messages, setMessages] = useState<
		{ role: "user" | "assistant"; content: string }[]
	>([]);
	const [chatInput, setChatInput] = useState("");
	const [chatLoading, setChatLoading] = useState(false);
	const chatScrollRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!loading && !user) {
			router.replace("/auth/signin");
		}
	}, [user, loading, router]);

	// Fetch documents whenever the selected space changes
	useEffect(() => {
		if (!selectedSpaceId) {
			setDocuments([]);
			return;
		}
		let cancelled = false;
		setDocsLoading(true);
		setMessages([]);
		const supabase = createPublishableBrowserClient();
		supabase
			.from("documents")
			.select("*")
			.eq("space_id", selectedSpaceId)
			.then(({ data }) => {
				if (!cancelled) {
					setDocuments(data ?? []);
					setDocsLoading(false);
				}
			});
		return () => {
			cancelled = true;
		};
	}, [selectedSpaceId]);

	// Auto-scroll chat to bottom on new messages
	useEffect(() => {
		chatScrollRef.current?.scrollTo({
			top: chatScrollRef.current.scrollHeight,
			behavior: "smooth",
		});
	}, [messages]);

	if (loading || !user) {
		return (
			<Flex
				align="center"
				justify="center"
				style={{ minHeight: "100vh" }}
			>
				<Spinner size="3" />
			</Flex>
		);
	}

	const refetchSpaces = async () => {
		const supabase = createPublishableBrowserClient();
		const { data } = await supabase
			.from("spaces")
			.select("*")
			.order("created_at", { ascending: true });
		if (data) setSpaces(data);
	};

	const handleCreateSpace = async () => {
		const name = newSpaceName.trim();
		if (!name) return;
		setCreating(true);
		try {
			const supabase = createPublishableBrowserClient();
			const { data, error } = await supabase
				.from("spaces")
				.insert({ name })
				.select()
				.single();
			if (!error && data) {
				await refetchSpaces();
				setSelectedSpaceId(data.id);
			}
		} catch (e) {
			console.error(e);
		} finally {
			setCreating(false);
			setNewSpaceName("");
			setDialogOpen(false);
		}
	};

	const selectedSpace = spaces.find((s) => s.id === selectedSpaceId) ?? null;

	const sendMessage = async () => {
		const content = chatInput.trim();
		if (!content || chatLoading) return;
		setChatInput("");
		setMessages((prev) => [...prev, { role: "user", content }]);
		setChatLoading(true);
		try {
			// TODO: call RAG API endpoint with selectedSpaceId + content
			setMessages((prev) => [
				...prev,
				{ role: "assistant", content: "(RAG response coming soon)" },
			]);
		} catch (e) {
			console.error(e);
		} finally {
			setChatLoading(false);
		}
	};

	return (
		<Flex style={{ minHeight: "100vh", background: "var(--gray-1)" }}>
			<Flex
				direction="column"
				style={{
					width: 240,
					minWidth: 240,
					borderRight: "1px solid var(--gray-4)",
					background: "var(--gray-2)",
					height: "100vh",
					position: "sticky",
					top: 0,
				}}
			>
				<Flex
					align="center"
					gap="2"
					px="3"
					py="4"
					style={{ borderBottom: "1px solid var(--gray-4)" }}
				>
					<Box
						style={{
							width: 28,
							height: 28,
							borderRadius: 6,
							background: "var(--indigo-9)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							flexShrink: 0,
						}}
					>
						<Text size="1" weight="bold" style={{ color: "#fff" }}>
							DS
						</Text>
					</Box>
					<Text
						size="3"
						weight="bold"
						style={{ color: "var(--gray-12)" }}
					>
						Doc Spaces
					</Text>
				</Flex>

				<Flex align="center" justify="between" px="3" pt="4" pb="1">
					<Text
						size="1"
						weight="medium"
						style={{
							color: "var(--gray-10)",
							letterSpacing: "0.06em",
							textTransform: "uppercase",
						}}
					>
						Spaces
					</Text>
					<Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
						<Dialog.Trigger>
							<IconButton
								size="1"
								variant="ghost"
								color="gray"
								radius="full"
								title="New Space"
								onClick={() =>
									setTimeout(
										() => inputRef.current?.focus(),
										50,
									)
								}
							>
								{/* plus icon */}
								<svg
									width="14"
									height="14"
									viewBox="0 0 15 15"
									fill="none"
								>
									<path
										d="M7.5 1v13M1 7.5h13"
										stroke="currentColor"
										strokeWidth="1.5"
										strokeLinecap="round"
									/>
								</svg>
							</IconButton>
						</Dialog.Trigger>
						<Dialog.Content maxWidth="360px">
							<Dialog.Title>New Space</Dialog.Title>
							<Dialog.Description size="2" mb="4" color="gray">
								Give your space a name.
							</Dialog.Description>
							<TextField.Root
								ref={inputRef}
								placeholder="e.g. Research Notes"
								value={newSpaceName}
								onChange={(e) =>
									setNewSpaceName(e.target.value)
								}
								onKeyDown={(e) => {
									if (e.key === "Enter") handleCreateSpace();
								}}
							/>
							<Flex gap="2" mt="4" justify="end">
								<Dialog.Close>
									<Button
										variant="soft"
										color="gray"
										disabled={creating}
									>
										Cancel
									</Button>
								</Dialog.Close>
								<Button
									onClick={handleCreateSpace}
									disabled={creating || !newSpaceName.trim()}
								>
									{creating ? <Spinner size="1" /> : "Create"}
								</Button>
							</Flex>
						</Dialog.Content>
					</Dialog.Root>
				</Flex>

				{/* Space list */}
				<ScrollArea style={{ flex: 1 }}>
					<Flex direction="column" gap="1" px="2" pb="2">
						{spaces.length === 0 ? (
							<Text
								size="2"
								color="gray"
								style={{ padding: "8px 4px" }}
							>
								No spaces yet
							</Text>
						) : (
							spaces.map((space) => {
								const isActive = space.id === selectedSpaceId;
								return (
									<Box
										key={space.id}
										onClick={() =>
											setSelectedSpaceId(space.id)
										}
										px="2"
										py="2"
										style={{
											borderRadius: 6,
											cursor: "pointer",
											background: isActive
												? "var(--indigo-3)"
												: "transparent",
											color: isActive
												? "var(--indigo-11)"
												: "var(--gray-11)",
											fontWeight: isActive ? 500 : 400,
											fontSize: 14,
											transition: "background 0.1s",
											userSelect: "none",
										}}
										onMouseEnter={(e) => {
											if (!isActive)
												(
													e.currentTarget as HTMLElement
												).style.background =
													"var(--gray-3)";
										}}
										onMouseLeave={(e) => {
											if (!isActive)
												(
													e.currentTarget as HTMLElement
												).style.background =
													"transparent";
										}}
									>
										{space.name}
									</Box>
								);
							})
						)}
					</Flex>
				</ScrollArea>

				<Flex
					direction="column"
					gap="1"
					px="3"
					py="3"
					style={{ borderTop: "1px solid var(--gray-4)" }}
				>
					<Text
						size="2"
						color="gray"
						style={{
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
							fontWeight: "bolder",
						}}
					>
						{user.email}
					</Text>
					<form action={signOut}>
						<Button
							size="2"
							color="indigo"
							type="submit"
							style={{
								width: "100%",
							}}
						>
							Sign out
						</Button>
					</form>
				</Flex>
			</Flex>

			{/* ── Main content ────────────────────────────────────── */}
			<Flex direction="column" style={{ flex: 1, overflow: "hidden" }}>
				{selectedSpace ? (
					<>
						{/* Space header */}
						<Flex
							direction="column"
							px="6"
							pt="5"
							pb="3"
							style={{ borderBottom: "1px solid var(--gray-4)" }}
						>
							<Text
								size="5"
								weight="bold"
								style={{ color: "var(--gray-12)" }}
							>
								{selectedSpace.name}
							</Text>
							<Text size="1" color="gray">
								Created{" "}
								{new Date(
									selectedSpace.created_at,
								).toLocaleDateString()}
							</Text>
						</Flex>

						{/* Body: loading / upload / chat */}
						{docsLoading ? (
							<Flex
								align="center"
								justify="center"
								style={{ flex: 1 }}
							>
								<Spinner size="3" />
							</Flex>
						) : documents.length === 0 ? (
							/* ── Upload UI ── */
							<Flex
								align="center"
								justify="center"
								direction="column"
								gap="3"
								style={{ flex: 1 }}
							>
								<svg
									width="40"
									height="40"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.2"
									style={{ color: "var(--gray-8)" }}
								>
									<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
									<polyline points="14 2 14 8 20 8" />
									<line x1="12" y1="18" x2="12" y2="12" />
									<line x1="9" y1="15" x2="15" y2="15" />
								</svg>
								<Text
									size="3"
									weight="medium"
									style={{ color: "var(--gray-11)" }}
								>
									No documents yet
								</Text>
								<Text size="2" color="gray">
									Upload PDFs to start chatting with them in
									an isolated manner with Retrieval Augemented
									Generation.
								</Text>
								<Flex
									align="center"
									justify="center"
									style={{
										width: 320,
										border: "2px dashed var(--gray-5)",
										borderRadius: 12,
										padding: 24,
										marginTop: 8,
									}}
								>
									<form action={uploadDoc} ref={formRef}>
										<Flex
											direction="column"
											align="center"
											gap="2"
										>
											<input
												ref={fileInputRef}
												type="file"
												name="file"
												accept=".pdf"
												style={{ display: "none" }}
												onChange={(e) =>
													setSelectedFile(
														e.target.files?.[0] ??
															null,
													)
												}
											/>
											<Button
												type="button"
												variant="soft"
												color="gray"
												onClick={() =>
													fileInputRef.current?.click()
												}
											>
												{selectedFile
													? selectedFile.name
													: "Choose PDF"}
											</Button>
											<input
												type="hidden"
												name="spaceId"
												value={selectedSpaceId ?? ""}
											/>
											<Button
												type="submit"
												disabled={!selectedFile}
												style={{ marginTop: 4 }}
											>
												Upload
											</Button>
										</Flex>
									</form>
								</Flex>
							</Flex>
						) : (
							/* ── Chat UI ── */
							<Flex
								direction="column"
								style={{ flex: 1, overflow: "hidden" }}
							>
								{/* Message list */}
								<Box
									ref={chatScrollRef}
									style={{
										flex: 1,
										overflowY: "auto",
										padding: "24px 32px",
										display: "flex",
										flexDirection: "column",
										gap: 12,
									}}
								>
									{messages.length === 0 && (
										<Flex
											align="center"
											justify="center"
											direction="column"
											gap="2"
											style={{
												flex: 1,
												marginTop: "20%",
											}}
										>
											<Text
												size="3"
												weight="medium"
												style={{
													color: "var(--gray-11)",
												}}
											>
												{documents.length} document
												{documents.length !== 1
													? "s"
													: ""}{" "}
												loaded
											</Text>
											<Text size="2" color="gray">
												Ask anything about your
												documents.
											</Text>
										</Flex>
									)}
									{messages.map((msg, i) => (
										<Flex
											key={i}
											justify={
												msg.role === "user"
													? "end"
													: "start"
											}
										>
											<Box
												style={{
													maxWidth: "70%",
													padding: "10px 14px",
													borderRadius:
														msg.role === "user"
															? "12px 12px 2px 12px"
															: "12px 12px 12px 2px",
													background:
														msg.role === "user"
															? "var(--indigo-9)"
															: "var(--gray-3)",
													color:
														msg.role === "user"
															? "#fff"
															: "var(--gray-12)",
												}}
											>
												<Text
													size="2"
													style={{
														whiteSpace: "pre-wrap",
													}}
												>
													{msg.content}
												</Text>
											</Box>
										</Flex>
									))}
									{chatLoading && (
										<Flex justify="start">
											<Box
												style={{
													padding: "10px 14px",
													borderRadius:
														"12px 12px 12px 2px",
													background: "var(--gray-3)",
												}}
											>
												<Spinner size="1" />
											</Box>
										</Flex>
									)}
								</Box>

								{/* Input bar */}
								<Flex
									gap="2"
									align="end"
									px="5"
									py="4"
									style={{
										borderTop: "1px solid var(--gray-4)",
									}}
								>
									<TextArea
										placeholder="Ask about your documents…"
										value={chatInput}
										onChange={(e) =>
											setChatInput(e.target.value)
										}
										onKeyDown={(e) => {
											if (
												e.key === "Enter" &&
												!e.shiftKey
											) {
												e.preventDefault();
												sendMessage();
											}
										}}
										style={{
											flex: 1,
											minHeight: 40,
											resize: "none",
										}}
										disabled={chatLoading}
									/>
									<Button
										onClick={sendMessage}
										disabled={
											!chatInput.trim() || chatLoading
										}
										style={{ alignSelf: "flex-end" }}
									>
										Send
									</Button>
								</Flex>
							</Flex>
						)}
					</>
				) : (
					<Flex
						align="center"
						justify="center"
						direction="column"
						gap="3"
						style={{ flex: 1, color: "var(--gray-10)" }}
					>
						<svg
							width="40"
							height="40"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.2"
						>
							<rect x="3" y="3" width="18" height="18" rx="3" />
							<path d="M3 9h18M9 21V9" />
						</svg>
						<Text size="3" color="gray">
							Select a space or create a new one
						</Text>
						<Button
							variant="soft"
							onClick={() => setDialogOpen(true)}
						>
							New Space
						</Button>
					</Flex>
				)}
			</Flex>
		</Flex>
	);
}

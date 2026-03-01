"use client";

import { useEffect, useRef, useState } from "react";
import {
	Box,
	Button,
	Dialog,
	Flex,
	Select,
	Spinner,
	Text,
	TextArea,
} from "@radix-ui/themes";
import { useDashboardStore, AVAILABLE_MODELS } from "@/lib/stores/dashboard";
import type { ModelId } from "@/lib/stores/dashboard";
import { uploadDoc } from "@/lib/actions/upload";

export default function ChatPanel() {
	const chatScrollRef = useRef<HTMLDivElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const [uploadOpen, setUploadOpen] = useState(false);
	const [uploadFile, setUploadFile] = useState<File | null>(null);
	const [uploading, setUploading] = useState(false);

	const documents = useDashboardStore((s) => s.documents);
	const selectedSpaceId = useDashboardStore((s) => s.selectedSpaceId);
	const messages = useDashboardStore((s) => s.messages);
	const chatInput = useDashboardStore((s) => s.chatInput);
	const chatLoading = useDashboardStore((s) => s.chatLoading);
	const setChatInput = useDashboardStore((s) => s.setChatInput);
	const sendMessage = useDashboardStore((s) => s.sendMessage);
	const fetchDocuments = useDashboardStore((s) => s.fetchDocuments);
	const selectedModel = useDashboardStore((s) => s.selectedModel);
	const setSelectedModel = useDashboardStore((s) => s.setSelectedModel);

	const processedCount = documents.filter(
		(d) => d.processed === "processed",
	).length;
	const processingCount = documents.filter(
		(d) => d.processed === "processing",
	).length;
	const canChat = processedCount > 0;

	// Auto-scroll chat to bottom on new messages
	useEffect(() => {
		chatScrollRef.current?.scrollTo({
			top: chatScrollRef.current.scrollHeight,
			behavior: "smooth",
		});
	}, [messages]);

	const handleUploadSubmit = async (
		e: React.SubmitEvent<HTMLFormElement>,
	) => {
		e.preventDefault();
		if (!uploadFile || !selectedSpaceId) return;
		setUploading(true);
		const formData = new FormData(e.currentTarget);
		await uploadDoc(formData);
		setUploadFile(null);
		setUploading(false);
		setUploadOpen(false);
		if (selectedSpaceId) fetchDocuments(selectedSpaceId);
	};

	return (
		<Flex direction="column" style={{ flex: 1, overflow: "hidden" }}>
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
						style={{ flex: 1, marginTop: "20%" }}
					>
						{canChat ? (
							<>
								<Text
									size="3"
									weight="medium"
									style={{ color: "var(--gray-11)" }}
								>
									{processedCount} of {documents.length}{" "}
									document
									{documents.length !== 1 ? "s" : ""} ready
								</Text>
								<Text size="2" color="gray">
									Ask anything about your documents.
								</Text>
							</>
						) : (
							<>
								<Spinner size="2" />
								<Text
									size="3"
									weight="medium"
									style={{ color: "var(--gray-11)" }}
								>
									Indexing{" "}
									{processingCount > 0
										? processingCount
										: documents.length}{" "}
									document
									{documents.length !== 1 ? "s" : ""}…
								</Text>
								<Text size="2" color="gray">
									Chat will unlock once at least one document
									is indexed.
								</Text>
							</>
						)}
					</Flex>
				)}

				{messages.map((msg, i) => (
					<Flex
						key={i}
						justify={msg.role === "user" ? "end" : "start"}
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
							<Text size="2" style={{ whiteSpace: "pre-wrap" }}>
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
								borderRadius: "12px 12px 12px 2px",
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
				direction="column"
				px="5"
				py="3"
				gap="1"
				style={{ borderTop: "1px solid var(--gray-4)" }}
			>
				{/* Model selector – compact */}
				<Select.Root
					size="1"
					value={selectedModel}
					onValueChange={(v) => setSelectedModel(v as ModelId)}
				>
					<Select.Trigger
						variant="ghost"
						style={{ alignSelf: "flex-start", fontSize: 12 }}
					/>
					<Select.Content position="popper" side="top">
						{AVAILABLE_MODELS.map((m) => (
							<Select.Item key={m.id} value={m.id}>
								{m.label}
							</Select.Item>
						))}
					</Select.Content>
				</Select.Root>

				<Flex gap="2" align="end">
					<TextArea
						placeholder={
							canChat
								? "Ask about your documents…"
								: "Waiting for documents to finish indexing…"
						}
						value={chatInput}
						onChange={(e) => setChatInput(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault();
								if (canChat) sendMessage();
							}
						}}
						style={{ flex: 1, minHeight: 40, resize: "none" }}
						disabled={chatLoading || !canChat}
					/>
					<Flex direction={"column"} gap={"2"}>
						{/* Upload dialog */}
						<Dialog.Root
							open={uploadOpen}
							onOpenChange={(open) => {
								setUploadOpen(open);
								if (!open) setUploadFile(null);
							}}
						>
							<Dialog.Trigger>
								<Button variant="soft">Upload Doc</Button>
							</Dialog.Trigger>

							<Dialog.Content maxWidth="360px">
								<Dialog.Title>Upload Document</Dialog.Title>
								<Dialog.Description
									size="2"
									mb="4"
									color="gray"
								>
									Add a PDF to this space.
								</Dialog.Description>

								<form onSubmit={handleUploadSubmit}>
									<Flex direction="column" gap="3">
										<input
											ref={fileInputRef}
											type="file"
											name="file"
											accept=".pdf"
											style={{ display: "none" }}
											onChange={(e) =>
												setUploadFile(
													e.target.files?.[0] ?? null,
												)
											}
										/>
										<input
											type="hidden"
											name="spaceId"
											value={selectedSpaceId ?? ""}
										/>
										<Button
											type="button"
											variant="soft"
											color="gray"
											onClick={() =>
												fileInputRef.current?.click()
											}
										>
											{uploadFile
												? uploadFile.name
												: "Choose PDF"}
										</Button>
										<Flex gap="2" justify="end">
											<Dialog.Close>
												<Button
													variant="soft"
													color="gray"
													type="button"
												>
													Cancel
												</Button>
											</Dialog.Close>
											<Button
												type="submit"
												disabled={
													!uploadFile || uploading
												}
											>
												{uploading
													? "Uploading…"
													: "Upload"}
											</Button>
										</Flex>
									</Flex>
								</form>
							</Dialog.Content>
						</Dialog.Root>

						<Button
							onClick={sendMessage}
							disabled={
								!chatInput.trim() || chatLoading || !canChat
							}
							style={{ alignSelf: "flex-end" }}
						>
							Send
						</Button>
					</Flex>
				</Flex>
			</Flex>
		</Flex>
	);
}

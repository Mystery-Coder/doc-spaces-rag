"use client";

import { useEffect, useRef } from "react";
import { Box, Button, Flex, Spinner, Text, TextArea } from "@radix-ui/themes";
import { useDashboardStore } from "@/lib/stores/dashboard";

export default function ChatPanel() {
	const chatScrollRef = useRef<HTMLDivElement>(null);

	const documents = useDashboardStore((s) => s.documents);
	const messages = useDashboardStore((s) => s.messages);
	const chatInput = useDashboardStore((s) => s.chatInput);
	const chatLoading = useDashboardStore((s) => s.chatLoading);
	const setChatInput = useDashboardStore((s) => s.setChatInput);
	const sendMessage = useDashboardStore((s) => s.sendMessage);

	// Auto-scroll chat to bottom on new messages
	useEffect(() => {
		chatScrollRef.current?.scrollTo({
			top: chatScrollRef.current.scrollHeight,
			behavior: "smooth",
		});
	}, [messages]);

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
						<Text
							size="3"
							weight="medium"
							style={{ color: "var(--gray-11)" }}
						>
							{documents.length} document
							{documents.length !== 1 ? "s" : ""} loaded
						</Text>
						<Text size="2" color="gray">
							Ask anything about your documents.
						</Text>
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
				gap="2"
				align="end"
				px="5"
				py="4"
				style={{ borderTop: "1px solid var(--gray-4)" }}
			>
				<TextArea
					placeholder="Ask about your documents…"
					value={chatInput}
					onChange={(e) => setChatInput(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter" && !e.shiftKey) {
							e.preventDefault();
							sendMessage();
						}
					}}
					style={{ flex: 1, minHeight: 40, resize: "none" }}
					disabled={chatLoading}
				/>
				<Button
					onClick={sendMessage}
					disabled={!chatInput.trim() || chatLoading}
					style={{ alignSelf: "flex-end" }}
				>
					Send
				</Button>
			</Flex>
		</Flex>
	);
}

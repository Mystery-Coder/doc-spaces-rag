"use client";

import { useRef, useState } from "react";
import { Button, Flex, Spinner, Text } from "@radix-ui/themes";
import { uploadDoc } from "@/lib/actions/upload";
import { useDashboardStore } from "@/lib/stores/dashboard";

export default function UploadPanel() {
	const fileInputRef = useRef<HTMLInputElement>(null);

	const [uploading, setUploading] = useState(false);

	const selectedSpaceId = useDashboardStore((s) => s.selectedSpaceId);
	const selectedFile = useDashboardStore((s) => s.selectedFile);
	const setSelectedFile = useDashboardStore((s) => s.setSelectedFile);
	const subscribeToDocuments = useDashboardStore(
		(s) => s.subscribeToDocuments,
	);
	const fetchDocuments = useDashboardStore((s) => s.fetchDocuments);

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!selectedFile || !selectedSpaceId) return;
		setUploading(true);
		// Subscribe before upload so we catch the INSERT + processing updates
		subscribeToDocuments(selectedSpaceId);
		const formData = new FormData(e.currentTarget);
		await uploadDoc(formData);
		setSelectedFile(null);
		// Fetch to sync store → documents.length > 0 → switches to ChatPanel
		await fetchDocuments(selectedSpaceId);
		setUploading(false);
	};

	if (uploading) {
		return (
			<Flex
				align="center"
				justify="center"
				direction="column"
				gap="3"
				style={{ flex: 1 }}
			>
				<Spinner size="3" />
				<Text
					size="3"
					weight="medium"
					style={{ color: "var(--gray-11)" }}
				>
					Uploading…
				</Text>
				<Text size="2" color="gray">
					Your document is being uploaded and will start indexing
					shortly.
				</Text>
			</Flex>
		);
	}

	return (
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
			<Text size="3" weight="medium" style={{ color: "var(--gray-11)" }}>
				No documents yet
			</Text>
			<Text size="2" color="gray">
				Upload PDFs to start chatting with them in an isolated manner
				with Retrieval Augmented Generation.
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
				<form onSubmit={handleSubmit}>
					<Flex direction="column" align="center" gap="2">
						<input
							ref={fileInputRef}
							type="file"
							name="file"
							accept=".pdf"
							style={{ display: "none" }}
							onChange={(e) =>
								setSelectedFile(e.target.files?.[0] ?? null)
							}
						/>
						<Button
							type="button"
							variant="soft"
							color="gray"
							onClick={() => fileInputRef.current?.click()}
						>
							{selectedFile ? selectedFile.name : "Choose PDF"}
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
	);
}

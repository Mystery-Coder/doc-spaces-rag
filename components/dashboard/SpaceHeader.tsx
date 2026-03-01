"use client";

import { Button, Flex, IconButton, Spinner, Text } from "@radix-ui/themes";
import type { Tables } from "@/lib/supabase/supabase";
import { useDashboardStore } from "@/lib/stores/dashboard";
import { createPublishableBrowserClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/stores/auth";
import { ReloadIcon } from "@radix-ui/react-icons";

interface SpaceHeaderProps {
	space: Tables<"spaces">;
}

export default function SpaceHeader({ space }: SpaceHeaderProps) {
	const documents = useDashboardStore((state) => state.documents);
	const realtimeChannel = useDashboardStore((s) => s._realtimeChannel);
	const fetchDocuments = useDashboardStore((s) => s.fetchDocuments);
	const selectedSpaceId = useDashboardStore((s) => s.selectedSpaceId);

	let processedCount = 0;
	let processingCount = 0;
	let failedCount = 0;

	for (let doc of documents) {
		switch (doc.processed) {
			case "processed": {
				processedCount += 1;
				break;
			}
			case "processing": {
				processingCount += 1;
				break;
			}
			case "failed": {
				failedCount += 1;
				break;
			}
		}
	}

	const handleRetryIndexing = async () => {
		const supabase = createPublishableBrowserClient();

		const edgeFunctionUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/index-uploaded-doc`;
		const {
			data: { session },
			error,
		} = await supabase.auth.getSession();
		const accessToken = session?.access_token;
		for (let doc of documents) {
			if (doc.processed === "failed") {
				await supabase
					.from("documents")
					.update({
						processed: "processing",
					})
					.eq("id", doc.id);

				fetch(edgeFunctionUrl, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${accessToken}`,
					},
					body: JSON.stringify({
						userID: doc.user_id,
						spaceID: doc.space_id,
						documentID: doc.id,
					}),
				}).catch((err) =>
					console.error("Edge function invocation failed:", err),
				);

				await fetchDocuments(selectedSpaceId!);
			}
		}
	};

	return (
		<Flex
			direction="column"
			px="6"
			pt="5"
			pb="3"
			style={{ borderBottom: "1px solid var(--gray-4)" }}
		>
			<Text size="5" weight="bold" style={{ color: "var(--gray-12)" }}>
				{space.name}
			</Text>
			<Flex direction={"column"}>
				<Text size="1" color="gray">
					Created {new Date(space.created_at).toLocaleDateString()}
				</Text>
				<Flex gap={"1"}>
					<Text size="1" color="violet">
						Processed {processedCount}/{documents.length} Documents,{" "}
						{failedCount} failed
					</Text>
					<Text>{realtimeChannel ? <Spinner /> : ""}</Text>
					{failedCount > 0 ? (
						<IconButton
							size={"1"}
							variant="outline"
							color="sky"
							onClick={handleRetryIndexing}
						>
							<ReloadIcon />
						</IconButton>
					) : (
						""
					)}
				</Flex>
			</Flex>
		</Flex>
	);
}

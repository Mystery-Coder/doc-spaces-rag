"use client";

import { Flex, Spinner, Text } from "@radix-ui/themes";
import type { Tables } from "@/lib/supabase/supabase";
import { useDashboardStore } from "@/lib/stores/dashboard";

interface SpaceHeaderProps {
	space: Tables<"spaces">;
}

export default function SpaceHeader({ space }: SpaceHeaderProps) {
	const documents = useDashboardStore((state) => state.documents);
	const realtimeChannel = useDashboardStore((s) => s._realtimeChannel);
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
			<Flex gap={"2"}>
				<Text size="1" color="gray">
					Created {new Date(space.created_at).toLocaleDateString()}
				</Text>
				<Text size="1" color="violet">
					Processed {processedCount}/{documents.length} Documents,{" "}
					{failedCount} failed
				</Text>
				<Text>{realtimeChannel ? <Spinner /> : ""}</Text>
			</Flex>
		</Flex>
	);
}

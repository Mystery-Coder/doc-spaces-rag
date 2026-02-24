"use client";

import { Button, Flex, Text } from "@radix-ui/themes";
import { useDashboardStore } from "@/lib/stores/dashboard";

export default function EmptyState() {
	const setDialogOpen = useDashboardStore((s) => s.setDialogOpen);

	return (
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
			<Button variant="soft" onClick={() => setDialogOpen(true)}>
				New Space
			</Button>
		</Flex>
	);
}

"use client";

import { Flex, Text } from "@radix-ui/themes";
import type { Tables } from "@/lib/supabase/supabase";

interface SpaceHeaderProps {
	space: Tables<"spaces">;
}

export default function SpaceHeader({ space }: SpaceHeaderProps) {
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
			<Text size="1" color="gray">
				Created {new Date(space.created_at).toLocaleDateString()}
			</Text>
		</Flex>
	);
}

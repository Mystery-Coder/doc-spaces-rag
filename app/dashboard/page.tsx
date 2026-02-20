"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
	Box,
	Button,
	Container,
	Flex,
	Heading,
	Text,
	Spinner,
} from "@radix-ui/themes";
import { useAuthStore } from "@/lib/stores/auth";
import { signOut } from "@/app/actions/auth";

export default function DashboardPage() {
	const router = useRouter();
	const { user, loading } = useAuthStore();

	useEffect(() => {
		if (!loading && !user) {
			router.replace("/auth/signin");
		}
	}, [user, loading, router]);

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

	const displayName = user.email;

	return (
		<Box style={{ minHeight: "100vh", background: "var(--gray-2)" }}>
			{/* Nav */}
			<Box
				style={{
					borderBottom: "1px solid var(--gray-4)",
					background: "var(--color-background)",
				}}
			>
				<Container size="4">
					<Flex align="center" justify="between" py="3">
						<Flex align="center" gap="2">
							<Box
								style={{
									width: 32,
									height: 32,
									borderRadius: 8,
									background: "var(--indigo-9)",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								<Text
									size="2"
									weight="bold"
									style={{ color: "#fff" }}
								>
									DS
								</Text>
							</Box>
							<Text
								size="4"
								weight="bold"
								style={{ color: "var(--gray-12)" }}
							>
								Doc Spaces
							</Text>
						</Flex>
						{displayName}
						<Flex align="center" gap="4">
							<form action={signOut}>
								<Button
									variant="ghost"
									size="2"
									color="gray"
									type="submit"
								>
									Sign out
								</Button>
							</form>
						</Flex>
					</Flex>
				</Container>
			</Box>

			{/* Content */}
			<Container size="3" py="9">
				placeholder
			</Container>
		</Box>
	);
}

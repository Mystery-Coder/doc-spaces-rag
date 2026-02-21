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
	TextField,
} from "@radix-ui/themes";
import { useAuthStore } from "@/lib/stores/auth";
import { signOut } from "@/app/actions/auth";
import { Space } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

interface DashboardProps {
	initialSpaces: Space[];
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

	const refetchSpaces = async () => {
		const supabase = createClient();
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
			const supabase = createClient();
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
						<Button size="2" color="cyan" type="submit">
							Sign out
						</Button>
					</form>
				</Flex>
			</Flex>

			{/* ── Main content ────────────────────────────────────── */}
			<Flex direction="column" style={{ flex: 1, overflow: "auto" }}>
				{selectedSpace ? (
					<Flex direction="column" p="6" gap="4">
						<Text
							size="6"
							weight="bold"
							style={{ color: "var(--gray-12)" }}
						>
							{selectedSpace.name}
						</Text>
						<Text size="2" color="gray">
							Created{" "}
							{new Date(
								selectedSpace.created_at,
							).toLocaleDateString()}
						</Text>
						{/* Future: document list / upload UI goes here */}
						<Flex
							align="center"
							justify="center"
							style={{
								height: 240,
								border: "2px dashed var(--gray-5)",
								borderRadius: 12,
								marginTop: 8,
							}}
						>
							<Text size="2" color="gray">
								No documents yet — upload one to get started.
							</Text>
						</Flex>
					</Flex>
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

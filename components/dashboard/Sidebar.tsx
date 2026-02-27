"use client";

import { useRef } from "react";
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
import { signOut } from "@/lib/actions/auth";
import { useDashboardStore } from "@/lib/stores/dashboard";

interface SidebarProps {
	userEmail: string;
}

export default function Sidebar({ userEmail }: SidebarProps) {
	const inputRef = useRef<HTMLInputElement>(null);

	const spaces = useDashboardStore((s) => s.spaces);
	const selectedSpaceId = useDashboardStore((s) => s.selectedSpaceId);
	const dialogOpen = useDashboardStore((s) => s.dialogOpen);
	const newSpaceName = useDashboardStore((s) => s.newSpaceName);
	const creating = useDashboardStore((s) => s.creating);

	const setSelectedSpaceId = useDashboardStore((s) => s.setSelectedSpaceId);
	const setDialogOpen = useDashboardStore((s) => s.setDialogOpen);
	const setNewSpaceName = useDashboardStore((s) => s.setNewSpaceName);
	const createSpace = useDashboardStore((s) => s.createSpace);

	return (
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
			{/* Logo */}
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

			{/* Heading + New-space dialog */}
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
								setTimeout(() => inputRef.current?.focus(), 50)
							}
						>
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
							onChange={(e) => setNewSpaceName(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter") createSpace();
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
								onClick={createSpace}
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
									onClick={() => setSelectedSpaceId(space.id)}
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
											).style.background = "transparent";
									}}
								>
									{space.name}
								</Box>
							);
						})
					)}
				</Flex>
			</ScrollArea>

			{/* User info + sign out */}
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
					{userEmail}
				</Text>
				<form action={signOut}>
					<Button
						size="2"
						color="indigo"
						type="submit"
						style={{ width: "100%" }}
					>
						Sign out
					</Button>
				</form>
			</Flex>
		</Flex>
	);
}

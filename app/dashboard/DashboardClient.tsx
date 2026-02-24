"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Flex, Spinner } from "@radix-ui/themes";
import { useAuthStore } from "@/lib/stores/auth";
import { useDashboardStore } from "@/lib/stores/dashboard";
import type { Tables } from "@/lib/supabase/supabase";

import Sidebar from "@/components/dashboard/Sidebar";
import SpaceHeader from "@/components/dashboard/SpaceHeader";
import UploadPanel from "@/components/dashboard/UploadPanel";
import ChatPanel from "@/components/dashboard/ChatPanel";
import EmptyState from "@/components/dashboard/EmptyState";

interface DashboardProps {
	initialSpaces: Tables<"spaces">[];
}

export default function DashboardClient({ initialSpaces }: DashboardProps) {
	const router = useRouter();
	const { user, loading } = useAuthStore();

	const spaces = useDashboardStore((s) => s.spaces);
	const selectedSpaceId = useDashboardStore((s) => s.selectedSpaceId);
	const docsLoading = useDashboardStore((s) => s.docsLoading);
	const documents = useDashboardStore((s) => s.documents);
	const hydrate = useDashboardStore((s) => s.hydrate);
	const unsubscribeDocuments = useDashboardStore(
		(s) => s.unsubscribeDocuments,
	);

	// Hydrate store with server-fetched spaces on mount
	useEffect(() => {
		hydrate(initialSpaces);
		return () => {
			unsubscribeDocuments();
		};
	}, []);

	// Redirect unauthenticated users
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

	const selectedSpace = spaces.find((s) => s.id === selectedSpaceId) ?? null;

	return (
		<Flex style={{ minHeight: "100vh", background: "var(--gray-1)" }}>
			<Sidebar userEmail={user.email ?? ""} />

			<Flex direction="column" style={{ flex: 1, overflow: "hidden" }}>
				{selectedSpace ? (
					<>
						<SpaceHeader space={selectedSpace} />

						{docsLoading ? (
							<Flex
								align="center"
								justify="center"
								style={{ flex: 1 }}
							>
								<Spinner size="3" />
							</Flex>
						) : documents.length === 0 ? (
							<UploadPanel />
						) : (
							<ChatPanel />
						)}
					</>
				) : (
					<EmptyState />
				)}
			</Flex>
		</Flex>
	);
}

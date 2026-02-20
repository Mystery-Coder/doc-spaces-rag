import Link from "next/link";
import {
	Box,
	Button,
	Container,
	Flex,
	Grid,
	Heading,
	Section,
	Text,
	Badge,
} from "@radix-ui/themes";

const features = [
	{
		title: "Organised Spaces",
		description:
			"Group your docs into dedicated spaces — one per project, product or team. Keep everything clean and contextual.",
		emoji: "\uD83D\uDCC1",
	},
	{
		title: "Semantic Search",
		description:
			"Find the right answer instantly with vector-powered search that understands meaning, not just keywords.",
		emoji: "\uD83D\uDD0D",
	},
	{
		title: "Chat with Docs",
		description:
			"Ask questions in plain language and get precise, cited answers drawn directly from your documentation.",
		emoji: "\uD83D\uDCAC",
	},
	{
		title: "RAG-Powered",
		description:
			"Built on retrieval-augmented generation so responses are always grounded in your actual content.",
		emoji: "⚡",
	},
];

export default function LandingPage() {
	return (
		<Box style={{ minHeight: "100vh", background: "var(--gray-1)" }}>
			{/* Nav */}
			<Box
				style={{
					borderBottom: "1px solid var(--gray-4)",
					background: "var(--color-background)",
					position: "sticky",
					top: 0,
					zIndex: 50,
					backdropFilter: "blur(12px)",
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
						<Flex gap="3" align="center">
							<Link
								href="/auth/signin"
								style={{ textDecoration: "none" }}
							>
								<Button variant="ghost" size="2" color="gray">
									Sign in
								</Button>
							</Link>
							<Link
								href="/auth/signin"
								style={{ textDecoration: "none" }}
							>
								<Button size="2">Get started</Button>
							</Link>
						</Flex>
					</Flex>
				</Container>
			</Box>

			{/* Hero */}
			<Section size="3">
				<Container size="3">
					<Flex direction="column" align="center" gap="5" py="9">
						<Badge
							size="2"
							variant="soft"
							color="indigo"
							radius="full"
						>
							Now in beta
						</Badge>
						<Heading
							as="h1"
							size="9"
							align="center"
							style={{
								maxWidth: 640,
								lineHeight: 1.1,
								color: "var(--gray-12)",
							}}
						>
							Your documentation,{" "}
							<Text style={{ color: "var(--indigo-10)" }}>
								finally useful
							</Text>
						</Heading>
						<Text
							size="5"
							align="center"
							color="gray"
							style={{ maxWidth: 520, lineHeight: 1.7 }}
						>
							Doc Spaces turns static documentation into an
							intelligent workspace. Organise your docs, search
							semantically, and chat for instant answers — powered
							by RAG.
						</Text>
						<Flex gap="3" mt="2">
							<Link
								href="/auth/signin"
								style={{ textDecoration: "none" }}
							>
								<Button size="4" radius="full">
									Start for free
								</Button>
							</Link>
							<Button
								size="4"
								variant="outline"
								radius="full"
								color="gray"
							>
								See how it works
							</Button>
						</Flex>
					</Flex>
				</Container>
			</Section>

			{/* Feature grid */}
			<Section size="3" style={{ background: "var(--gray-2)" }}>
				<Container size="3">
					<Flex direction="column" align="center" gap="2" mb="8">
						<Heading
							size="7"
							align="center"
							style={{ color: "var(--gray-12)" }}
						>
							Everything you need
						</Heading>
						<Text size="4" color="gray" align="center">
							One workspace for all your documentation needs
						</Text>
					</Flex>
					<Grid columns={{ initial: "1", sm: "2" }} gap="4">
						{features.map(({ emoji, title, description }) => (
							<Box
								key={title}
								p="6"
								style={{
									background: "var(--color-background)",
									borderRadius: "var(--radius-4)",
									border: "1px solid var(--gray-4)",
								}}
							>
								<Flex direction="column" gap="3">
									<Text size="6">{emoji}</Text>
									<Heading
										size="4"
										style={{ color: "var(--gray-12)" }}
									>
										{title}
									</Heading>
									<Text
										size="3"
										color="gray"
										style={{ lineHeight: 1.6 }}
									>
										{description}
									</Text>
								</Flex>
							</Box>
						))}
					</Grid>
				</Container>
			</Section>

			{/* CTA */}
			<Section size="3">
				<Container size="2">
					<Box
						p="9"
						style={{
							background: "var(--indigo-9)",
							borderRadius: "var(--radius-5)",
							textAlign: "center",
						}}
					>
						<Flex direction="column" align="center" gap="4">
							<Heading size="7" style={{ color: "#fff" }}>
								Ready to get started?
							</Heading>
							<Text
								size="4"
								style={{
									color: "var(--indigo-3)",
									maxWidth: 400,
								}}
							>
								Join teams already using Doc Spaces to make
								their documentation work for them.
							</Text>
							<Link
								href="/auth/signin"
								style={{ textDecoration: "none" }}
							>
								<Button
									size="4"
									radius="full"
									style={{
										background: "#fff",
										color: "var(--indigo-9)",
									}}
								>
									Create your first space
								</Button>
							</Link>
						</Flex>
					</Box>
				</Container>
			</Section>

			{/* Footer */}
			<Box
				py="5"
				style={{
					borderTop: "1px solid var(--gray-4)",
					background: "var(--color-background)",
				}}
			>
				<Container size="4">
					<Flex align="center" justify="between">
						<Flex align="center" gap="2">
							<Box
								style={{
									width: 24,
									height: 24,
									borderRadius: 6,
									background: "var(--indigo-9)",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								<Text
									size="1"
									weight="bold"
									style={{ color: "#fff" }}
								>
									DS
								</Text>
							</Box>
							<Text size="2" color="gray">
								Doc Spaces
							</Text>
						</Flex>
						<Text size="2" color="gray">
							© {new Date().getFullYear()} Doc Spaces. All rights
							reserved.
						</Text>
					</Flex>
				</Container>
			</Box>
		</Box>
	);
}

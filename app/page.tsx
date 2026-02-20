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
							Doc Spaces
						</Heading>
						<Text
							size="5"
							align="center"
							color="gray"
							style={{ maxWidth: 520, lineHeight: 1.7 }}
						>
							Create Doc Spaces, Upload your related docs, query
							them with RAG
						</Text>
						<Flex gap="3" mt="2">
							<Link
								href="/auth/signin"
								style={{ textDecoration: "none" }}
							>
								<Button size="4" radius="full">
									Start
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
		</Box>
	);
}

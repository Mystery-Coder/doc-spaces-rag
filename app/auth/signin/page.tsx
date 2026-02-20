"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
	Box,
	Button,
	Container,
	Flex,
	Heading,
	Separator,
	Spinner,
	Text,
	TextField,
	Callout,
} from "@radix-ui/themes";
import {
	ExclamationTriangleIcon,
	EnvelopeOpenIcon,
} from "@radix-ui/react-icons";
import {
	signInWithEmail,
	signUpWithEmail,
	signInWithGoogle,
} from "@/app/actions/auth";

function SignInForm() {
	const searchParams = useSearchParams();
	const errorMsg = searchParams.get("error");
	const infoMsg = searchParams.get("message");
	const [mode, setMode] = useState<"signin" | "signup">("signin");

	return (
		<Box
			style={{
				minHeight: "100vh",
				background: "var(--gray-2)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
			}}
		>
			<Container
				size="1"
				style={{ width: "100%", maxWidth: 420, padding: "0 16px" }}
			>
				{/* Logo */}
				<Flex direction="column" align="center" mb="6">
					<Link href="/" style={{ textDecoration: "none" }}>
						<Flex align="center" gap="2" mb="1">
							<Box
								style={{
									width: 36,
									height: 36,
									borderRadius: 10,
									background: "var(--indigo-9)",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								<Text
									size="3"
									weight="bold"
									style={{ color: "#fff" }}
								>
									DS
								</Text>
							</Box>
							<Text
								size="5"
								weight="bold"
								style={{ color: "var(--gray-12)" }}
							>
								Doc Spaces
							</Text>
						</Flex>
					</Link>
					<Heading
						size="5"
						mt="4"
						style={{ color: "var(--gray-12)" }}
					>
						{mode === "signin"
							? "Welcome back"
							: "Create an account"}
					</Heading>
					<Text size="2" color="gray" mt="1">
						{mode === "signin"
							? "Sign in to your workspace"
							: "Get started with Doc Spaces"}
					</Text>
				</Flex>

				{/* Card */}
				<Box
					p="6"
					style={{
						background: "var(--color-background)",
						borderRadius: "var(--radius-4)",
						border: "1px solid var(--gray-4)",
						boxShadow: "0 1px 4px var(--gray-a4)",
					}}
				>
					{/* Alerts */}
					{errorMsg && (
						<Callout.Root color="red" mb="4" size="1">
							<Callout.Icon>
								<ExclamationTriangleIcon />
							</Callout.Icon>
							<Callout.Text>{errorMsg}</Callout.Text>
						</Callout.Root>
					)}
					{infoMsg && (
						<Callout.Root color="indigo" mb="4" size="1">
							<Callout.Icon>
								<EnvelopeOpenIcon />
							</Callout.Icon>
							<Callout.Text>{infoMsg}</Callout.Text>
						</Callout.Root>
					)}

					{/* Google OAuth */}
					<form action={signInWithGoogle}>
						<Button
							type="submit"
							variant="outline"
							size="3"
							style={{ width: "100%", cursor: "pointer" }}
							color="gray"
						>
							<svg
								width="18"
								height="18"
								viewBox="0 0 18 18"
								aria-hidden="true"
							>
								<path
									d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
									fill="#4285F4"
								/>
								<path
									d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
									fill="#34A853"
								/>
								<path
									d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
									fill="#FBBC05"
								/>
								<path
									d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58Z"
									fill="#EA4335"
								/>
							</svg>
							Continue with Google
						</Button>
					</form>

					<Flex align="center" gap="3" my="4">
						<Separator style={{ flex: 1 }} />
						<Text size="1" color="gray">
							or continue with email
						</Text>
						<Separator style={{ flex: 1 }} />
					</Flex>

					{/* Email form */}
					<form
						action={
							mode === "signin"
								? signInWithEmail
								: signUpWithEmail
						}
					>
						<Flex direction="column" gap="3">
							<Box>
								<Text
									as="label"
									size="2"
									weight="medium"
									htmlFor="email"
									mb="1"
									style={{
										display: "block",
										color: "var(--gray-11)",
									}}
								>
									Email
								</Text>
								<TextField.Root
									id="email"
									name="email"
									type="email"
									placeholder="you@example.com"
									required
									size="3"
									style={{ width: "100%" }}
								/>
							</Box>
							<Box>
								<Flex justify="between" align="center" mb="1">
									<Text
										as="label"
										size="2"
										weight="medium"
										htmlFor="password"
										style={{ color: "var(--gray-11)" }}
									>
										Password
									</Text>
									{mode === "signin" && (
										<Link
											href="/auth/forgot-password"
											style={{ textDecoration: "none" }}
										>
											<Text size="1" color="indigo">
												Forgot password?
											</Text>
										</Link>
									)}
								</Flex>
								<TextField.Root
									id="password"
									name="password"
									type="password"
									placeholder="••••••••"
									required
									size="3"
									style={{ width: "100%" }}
								/>
							</Box>
							<Button
								type="submit"
								size="3"
								style={{ width: "100%", marginTop: 4 }}
							>
								{mode === "signin"
									? "Sign in"
									: "Create account"}
							</Button>
						</Flex>
					</form>
				</Box>

				{/* Toggle mode */}
				<Flex justify="center" mt="4">
					<Text size="2" color="gray">
						{mode === "signin"
							? "Don't have an account? "
							: "Already have an account? "}
						<Text
							size="2"
							color="indigo"
							style={{ cursor: "pointer" }}
							onClick={() =>
								setMode(mode === "signin" ? "signup" : "signin")
							}
						>
							{mode === "signin" ? "Sign up" : "Sign in"}
						</Text>
					</Text>
				</Flex>
			</Container>
		</Box>
	);
}

export default function SignInPage() {
	return (
		<Suspense
			fallback={
				<Flex
					align="center"
					justify="center"
					style={{ minHeight: "100vh" }}
				>
					<Spinner size="3" />
				</Flex>
			}
		>
			<SignInForm />
		</Suspense>
	);
}

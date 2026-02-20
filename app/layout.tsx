import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Theme } from "@radix-ui/themes";
import { AuthProvider } from "@/components/AuthProvider";
import "@radix-ui/themes/styles.css";
import "./globals.css";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "Doc Spaces — AI-powered documentation workspace",
	description:
		"Organise, search and chat with your documentation using retrieval-augmented generation.",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body className={`${geistSans.variable} antialiased`}>
				<Theme
					appearance="dark"
					accentColor="indigo"
					grayColor="slate"
					radius="medium"
					scaling="100%"
					hasBackground
				>
					<AuthProvider>{children}</AuthProvider>
				</Theme>
			</body>
		</html>
	);
}

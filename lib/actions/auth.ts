"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSidePublishableClient } from "@/lib/supabase/server";

export async function signInWithEmail(formData: FormData) {
	const supabase = await createServerSidePublishableClient();

	const email = formData.get("email") as string;
	const password = formData.get("password") as string;

	const { error } = await supabase.auth.signInWithPassword({
		email,
		password,
	});

	if (error) {
		redirect(`/auth/signin?error=${encodeURIComponent(error.message)}`);
	}

	revalidatePath("/", "layout");
	redirect("/dashboard");
}

export async function signUpWithEmail(formData: FormData) {
	const supabase = await createServerSidePublishableClient();

	const email = formData.get("email") as string;
	const password = formData.get("password") as string;

	const { error } = await supabase.auth.signUp({
		email,
		password,
		options: {
			emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`,
		},
	});

	if (error) {
		redirect(`/auth/signin?error=${encodeURIComponent(error.message)}`);
	}

	revalidatePath("/", "layout");
	redirect("/auth/signin?message=Check your email to confirm your account");
}

export async function signInWithGoogle() {
	const supabase = await createServerSidePublishableClient();

	const { data, error } = await supabase.auth.signInWithOAuth({
		provider: "google",
		options: {
			redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`,
		},
	});

	if (error) {
		redirect(`/auth/signin?error=${encodeURIComponent(error.message)}`);
	}

	if (data.url) {
		redirect(data.url);
	}
}

export async function signOut() {
	const supabase = await createServerSidePublishableClient();
	await supabase.auth.signOut();
	revalidatePath("/", "layout");
	redirect("/");
}

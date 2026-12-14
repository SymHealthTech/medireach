import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * MediReach has no login of its own on the main site: doctors and clinic or
 * hospital owners log in from their website ("Doctor login" in its footer),
 * which opens the standalone /doctor-login. This old address (old emails,
 * bookmarks, NextAuth's error redirects) goes there too, keeping the error.
 */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  redirect(typeof error === "string" && /^\w{1,40}$/.test(error) ? `/doctor-login?error=${error}` : "/doctor-login");
}

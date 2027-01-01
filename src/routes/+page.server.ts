import type { Config } from '@sveltejs/adapter-vercel';
import { profile } from '$lib/portfolio';
import { fetchContributions } from '$lib/server/github';

export const config: Config = { isr: { expiration: 3600 } };

export async function load() {
	try {
		return { contributions: await fetchContributions(profile.github.split('/').pop()!) };
	} catch (error) {
		// The page hides the calendar when GitHub is unavailable.
		console.error('GitHub contributions unavailable:', error);
		return { contributions: null };
	}
}

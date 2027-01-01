export type ContributionDay = { date: string; level: number; count: number };

// shortcut: reads GitHub's undocumented calendar HTML, switch to the GraphQL API (needs a token) if the format keeps breaking.
export function parseContributions(html: string): ContributionDay[] {
	const tooltips = new Map(
		[...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)/g)].map((m) => [m[1], m[2]])
	);
	const days = [...html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)].map(([cell]) => {
		const attribute = (name: string) => cell.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? '';
		const date = attribute('data-date');
		const level = attribute('data-level');
		const count = tooltips
			.get(attribute('id'))
			?.trim()
			.match(/^(No|[\d,]+) contribution/)?.[1];
		if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^[0-4]$/.test(level) || !count)
			throw new Error('Unexpected GitHub contribution calendar format');
		return {
			date,
			level: Number(level),
			count: count === 'No' ? 0 : Number(count.replaceAll(',', ''))
		};
	});
	if (!days.length) throw new Error('No days in the GitHub contribution calendar');
	// GitHub lists the cells weekday by weekday, not in date order.
	return days.sort((a, b) => a.date.localeCompare(b.date));
}

export async function fetchContributions(username: string) {
	const response = await fetch(`https://github.com/users/${username}/contributions`, {
		signal: AbortSignal.timeout(5000)
	});
	if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);
	return parseContributions(await response.text());
}

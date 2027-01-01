<script lang="ts">
	import { profile } from '$lib/portfolio';
	let { days }: { days: { date: string; level: number; count: number }[] } = $props();

	const format = (date: string, options: Intl.DateTimeFormatOptions) =>
		new Date(date).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
	const contributions = (count: number) =>
		`${count.toLocaleString('en-US')} contribution${count === 1 ? '' : 's'}`;

	const offset = $derived(new Date(days[0].date).getUTCDay());
	const column = (index: number) => Math.floor((index + offset) / 7) + 1;
	const weeks = $derived(column(days.length - 1));
	// A label needs about three columns, so a month that has only just started gets none.
	const months = $derived(
		days
			.map(({ date }, index) => ({ date, column: column(index) }))
			.filter((day) => day.date.endsWith('-01') && day.column <= weeks - 2)
	);
	const total = $derived(days.reduce((sum, day) => sum + day.count, 0));
	const activeDays = $derived(days.filter((day) => day.count).length);

	let wave = $state<'waiting' | 'running'>();
	function reveal(node: HTMLElement) {
		node.scrollLeft = node.scrollWidth;
		// Start the wave at the first visible week: small screens open scrolled to the latest ones.
		node.style.setProperty('--first', `${(node.scrollLeft / node.scrollWidth) * weeks}`);
		wave = 'waiting';
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				wave = 'running';
				observer.disconnect();
			},
			{ threshold: 0.4 }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}
</script>

<div class="calendar">
	<div class="calendar-head">
		<div>
			<span class="label">GITHUB ACTIVITY</span>
			<h3>{contributions(total)} in the last year</h3>
		</div>
		<a href={profile.github} target="_blank" rel="external noreferrer"
			>View on GitHub <span>↗</span></a
		>
	</div>
	<div class="scroller" data-wave={wave} {@attach reveal}>
		<div
			class="grid"
			style:--weeks={weeks}
			role="img"
			aria-label={`Contribution calendar: ${contributions(total)} on ${activeDays} day${activeDays === 1 ? '' : 's'} in the last year`}
		>
			{#each months as month (month.date)}
				<span class="month" style:grid-column={month.column}
					>{format(month.date, { month: 'short' })}</span
				>
			{/each}
			{#each days as day, index (day.date)}
				<i
					data-level={day.level}
					style:--row={((index + offset) % 7) + 2}
					style:--column={column(index)}
					title={`${contributions(day.count)} on ${format(day.date, { dateStyle: 'long' })}`}
				></i>
			{/each}
		</div>
	</div>
	<div class="legend" aria-hidden="true">
		LESS {#each [0, 1, 2, 3, 4] as level (level)}<i data-level={level}></i>{/each} MORE
	</div>
</div>

<style>
	.calendar {
		border-top: 1px solid var(--line);
		padding: 35px 0;
	}
	.calendar-head {
		display: flex;
		justify-content: space-between;
		align-items: end;
		gap: 20px;
		margin-bottom: 22px;
	}
	.label {
		font: 9px var(--mono);
		letter-spacing: 0.09em;
	}
	h3 {
		font-size: 14px;
		font-weight: 500;
		margin: 22px 0 0;
	}
	a {
		font-size: 11px;
		white-space: nowrap;
	}
	a > span {
		color: var(--quiet);
	}
	.scroller {
		overflow-x: auto;
		padding-bottom: 10px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(var(--weeks), minmax(11px, 1fr));
		gap: 3px;
	}
	.month {
		grid-row: 1;
		width: 0;
		white-space: nowrap;
		font: 8px/1.7 var(--mono);
		text-transform: uppercase;
		color: var(--quiet);
	}
	i {
		--strength: 0%;
		aspect-ratio: 1;
		border-radius: 2px;
		background: color-mix(in srgb, var(--contribution) var(--strength), var(--surface-raised));
	}
	i[data-level='1'] {
		--strength: 30%;
	}
	i[data-level='2'] {
		--strength: 52%;
	}
	i[data-level='3'] {
		--strength: 76%;
	}
	i[data-level='4'] {
		--strength: 100%;
	}
	.grid i {
		grid-area: var(--row) / var(--column);
	}
	/* Paused motion would freeze the cells as dots, so it skips the wave. */
	:global(:root:not([data-motion='paused'])) .scroller[data-wave] .grid i {
		animation: develop 0.8s cubic-bezier(0.2, 0.7, 0.3, 1) both paused;
		animation-delay: calc((var(--column) - var(--first)) * 22ms + var(--row) * 28ms);
	}
	:global(:root:not([data-motion='paused'])) .scroller[data-wave='running'] .grid i {
		animation-play-state: running;
	}
	@keyframes develop {
		from {
			scale: 0.2;
			border-radius: 50%;
			background: var(--art-soft);
		}
		45% {
			background: var(--surface-raised);
		}
	}
	.legend {
		display: flex;
		justify-content: end;
		align-items: center;
		gap: 3px;
		margin-top: 4px;
		font: 8px var(--mono);
		color: var(--quiet);
	}
	.legend i {
		width: 10px;
	}
	.legend i:first-of-type {
		margin-left: 5px;
	}
	.legend i:last-of-type {
		margin-right: 5px;
	}
</style>

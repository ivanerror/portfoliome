import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseContributions } from './github.ts';

const day = (id: string, date: string, level: string, label: string) =>
	`<td data-date="${date}" id="${id}" data-level="${level}" class="ContributionCalendar-day"></td>
	<tool-tip id="tooltip-${id}" for="${id}" class="sr-only">${label}</tool-tip>`;

test('reads days in date order with their counts', () => {
	const html =
		day('a', '2026-01-04', '4', '1,234 contributions on January 4th.') +
		day('b', '2025-12-29', '0', 'No contributions on December 29th.') +
		day('c', '2025-12-30', '1', '1 contribution on December 30th.') +
		'<div data-level="0" class="ContributionCalendar-day"></div>';
	assert.deepEqual(parseContributions(html), [
		{ date: '2025-12-29', level: 0, count: 0 },
		{ date: '2025-12-30', level: 1, count: 1 },
		{ date: '2026-01-04', level: 4, count: 1234 }
	]);
});

test('rejects a changed format', () => {
	assert.throws(() => parseContributions('<html></html>'));
	assert.throws(() => parseContributions(day('a', '2026-01-04', '9', '1 contribution on …')));
	assert.throws(() => parseContributions(day('a', '2026-01-04', '1', 'Something else')));
});

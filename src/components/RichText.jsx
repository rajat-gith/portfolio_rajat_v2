import { useState } from "react";
import { highlightMetrics } from "../utils/highlight";

// A line starting with one of these (followed by a space) is a bullet point.
const BULLET = /^\s*[•●▪‣◦·*\-–]\s+/;

// Turn CMS text into blocks: plain lines become paragraphs, and consecutive
// bullet lines become one list.
function parse(text) {
	const blocks = [];
	for (const raw of String(text).split(/\r?\n/)) {
		const line = raw.trim();
		if (!line) continue;
		const bullet = line.match(BULLET);
		if (bullet) {
			const item = line.slice(bullet[0].length);
			const last = blocks[blocks.length - 1];
			if (last?.type === "list") last.items.push(item);
			else blocks.push({ type: "list", items: [item] });
		} else {
			blocks.push({ type: "text", text: line });
		}
	}
	return blocks;
}

// Keep only the first `max` lines (paragraphs and bullets each count as one).
function limit(blocks, max) {
	const out = [];
	let left = max;
	for (const b of blocks) {
		if (left <= 0) break;
		if (b.type === "text") {
			out.push(b);
			left -= 1;
		} else {
			out.push({ ...b, items: b.items.slice(0, left) });
			left -= b.items.length;
		}
	}
	return out;
}

const count = blocks =>
	blocks.reduce((n, b) => n + (b.type === "text" ? 1 : b.items.length), 0);

// Renders multi-line CMS text: each line on its own line, and "•" lines as a
// bullet list whose wrapped lines stay aligned. With `maxItems`, longer text is
// cut short behind a "Show more" toggle. With `highlight`, achievement numbers
// ("95%", "1,000+", "30-minute") get a marker stroke.
export function RichText({ text, className = "", maxItems, highlight = false }) {
	const [expanded, setExpanded] = useState(false);
	if (!text) return null;

	const blocks = parse(text);
	const collapsible = maxItems && count(blocks) > maxItems;
	const shown = collapsible && !expanded ? limit(blocks, maxItems) : blocks;
	const fmt = highlight ? highlightMetrics : (t) => t;

	return (
		<div className={`space-y-2 ${className}`}>
			{shown.map((b, i) =>
				b.type === "text" ? (
					<p key={i}>{fmt(b.text)}</p>
				) : (
					<ul key={i} className="space-y-1.5">
						{b.items.map((item, j) => (
							<li key={j} className="relative pl-4">
								<span
									aria-hidden="true"
									className="absolute left-0 top-[0.62em] w-2 h-px bg-accent"
								/>
								{fmt(item)}
							</li>
						))}
					</ul>
				),
			)}
			{collapsible && (
				<button
					type="button"
					onClick={() => setExpanded(e => !e)}
					className="text-xs font-semibold text-accent hover:underline"
				>
					{expanded ? "Show less ↑" : `Show more (${count(blocks) - maxItems}) ↓`}
				</button>
			)}
		</div>
	);
}

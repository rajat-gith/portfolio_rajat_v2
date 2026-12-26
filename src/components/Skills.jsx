import { useFetch } from "../hooks/useFetch";
import { useFadeIn } from "../hooks/useFadeIn";
import { getSkills } from "../services/api";
import { Skeleton } from "./Skeleton";
import { SectionStatus } from "./SectionStatus";
import { SheetHeader } from "./Sheet";

// Power cells: how much charge each skill runs on.
const CELLS = { Advanced: 3, Expert: 3, Intermediate: 2, Beginner: 1 };
const LABEL = { 3: "Advanced", 2: "Working", 1: "Learning" };

const CATEGORY_ORDER = ["Programming", "Technical", "Design", "Creative", "Management", "Communication", "Marketing", "Other"];
const CATEGORY_NAME = {
	Programming: "Languages & frameworks",
	Technical: "Cloud & backend systems",
	Management: "Ways of working",
};

function Cells({ n }) {
	return (
		<span className="flex gap-[3px]" aria-hidden="true">
			{[1, 2, 3].map((i) => (
				<span
					key={i}
					className={`w-2.5 h-3.5 border ${i <= n ? "bg-accent border-accent" : "border-ink/30"}`}
					style={{ borderRadius: 1 }}
				/>
			))}
		</span>
	);
}

function SystemPanel({ code, category, skills, index }) {
	const ref = useFadeIn(index * 60);
	// Strongest first, then A–Z.
	const rows = skills
		.map((s) => ({ ...s, n: CELLS[s.level] || 2 }))
		.sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));

	return (
		<div ref={ref} className="fade-up drafted plate">
			<div className="flex items-center justify-between px-5 py-3 border-b border-ink/20">
				<p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-accent">{code}</p>
				<p className="sheet-label">{rows.length} {rows.length === 1 ? "unit" : "units"}</p>
			</div>
			<h3 className="px-5 pt-4 font-display text-2xl text-ink">{CATEGORY_NAME[category] || category}</h3>
			<ul className="px-5 pt-3 pb-5">
				{rows.map((s) => (
					<li key={s._id} className="flex items-center gap-3 py-[7px] border-b border-dashed border-ink/15 last:border-0">
						<span className="text-[14px] text-ink">{s.name}</span>
						<span className="flex-1" />
						<span className="sr-only">{LABEL[s.n]}</span>
						<Cells n={s.n} />
					</li>
				))}
			</ul>
		</div>
	);
}

export default function Skills() {
	const { data: skills, loading, error } = useFetch(getSkills);

	// Known categories first (in CATEGORY_ORDER), then any others the CMS returns.
	const categories = [
		...CATEGORY_ORDER,
		...new Set((skills || []).map((s) => s.category).filter((c) => !CATEGORY_ORDER.includes(c))),
	];
	const groups = categories
		.map((cat) => [cat, (skills || []).filter((s) => s.category === cat)])
		.filter(([, list]) => list.length);

	return (
		<section id="skills" className="py-24 px-6 max-w-6xl mx-auto">
			<SheetHeader
				no="06"
				mark="S"
				kicker="Onboard systems"
				title="What the suit runs on"
				intro="Charge level is honest: three cells is what I reach for under pressure, one is what I'm still learning."
			/>

			<div className="flex flex-wrap gap-6 mb-8 font-mono text-[11px] text-zinc-500">
				{[3, 2, 1].map((n) => (
					<span key={n} className="flex items-center gap-2">
						<Cells n={n} />
						{LABEL[n]}
					</span>
				))}
			</div>

			{loading ? (
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					{[1, 2, 3].map((i) => (
						<Skeleton key={i} className="h-80" />
					))}
				</div>
			) : !groups.length ? (
				<SectionStatus error={error} empty="No skills added yet." />
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
					{groups.map(([cat, list], i) => (
						<SystemPanel key={cat} code={`SYS-${String(i + 1).padStart(2, "0")}`} category={cat} skills={list} index={i} />
					))}
				</div>
			)}
		</section>
	);
}

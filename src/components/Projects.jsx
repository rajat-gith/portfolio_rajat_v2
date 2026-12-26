import { useFetch } from "../hooks/useFetch";
import { useFadeIn } from "../hooks/useFadeIn";
import { getProjects } from "../services/api";
import { Skeleton } from "./Skeleton";
import { SectionStatus } from "./SectionStatus";
import { RichText } from "./RichText";
import { SheetHeader } from "./Sheet";
import { formatMonthYear } from "../utils/date";

const proto = (i) => `PROTO-${String(i + 1).padStart(2, "0")}`;

const period = (p) =>
	p.start_date
		? `${formatMonthYear(p.start_date)} – ${p.is_ongoing ? "present" : formatMonthYear(p.end_date) || "—"}`
		: "";

function Links({ project, compact = false }) {
	const cls = compact ? "font-mono text-xs uppercase tracking-[0.12em] link-underline hover:text-accent transition-colors" : "";
	return (
		<div className={`flex flex-wrap gap-3 ${compact ? "gap-x-5" : ""}`}>
			{project.live_demo_link && (
				<a href={project.live_demo_link} target="_blank" rel="noreferrer" className={compact ? `${cls} text-accent` : "btn-red"}>
					Live build ↗
				</a>
			)}
			{project.repository_link && (
				<a href={project.repository_link} target="_blank" rel="noreferrer" className={compact ? `${cls} text-zinc-500` : "btn-line"}>
					Source ↗
				</a>
			)}
		</div>
	);
}

// Achievements read as test results on the drawing.
function Results({ items }) {
	if (!items?.length) return null;
	return (
		<div className="mt-6">
			<p className="sheet-label mb-2">Test results</p>
			<ul className="space-y-1.5">
				{items.map((a) => (
					<li key={a} className="flex gap-2.5 text-[14px] text-ink">
						<span aria-hidden="true" className="mt-[3px] grid place-items-center w-4 h-4 shrink-0 border border-accent text-accent text-[10px] leading-none">
							✓
						</span>
						<span className="font-medium">{a}</span>
					</li>
				))}
			</ul>
		</div>
	);
}

function FeaturedProject({ project }) {
	const ref = useFadeIn(60);
	const spec = [
		["Role", project.role],
		["Team", project.team_size ? (project.team_size === 1 ? "Solo build" : `${project.team_size} people`) : ""],
		["Type", project.project_type],
		["Status", project.is_ongoing ? "In service" : "Shipped"],
		["Period", period(project)],
	].filter(([, v]) => v);

	return (
		<article ref={ref} className="fade-up drafted plate grid lg:grid-cols-[230px_1fr] mb-10 overflow-hidden">
			{/* Spec column */}
			<div className="border-b lg:border-b-0 lg:border-r border-ink/25 bg-light-bg2/60 dark:bg-dark-bg2/60 p-6">
				<p className="font-mono text-xs font-semibold text-accent tracking-[0.16em]">{proto(0)} · LEAD</p>
				<dl className="mt-5 grid grid-cols-2 lg:grid-cols-1 gap-4">
					{spec.map(([k, v]) => (
						<div key={k}>
							<dt className="sheet-label !text-[9.5px]">{k}</dt>
							<dd className="mt-0.5 text-[14px] text-ink capitalize">{v}</dd>
						</div>
					))}
				</dl>
			</div>

			<div className="p-6 md:p-8">
				<h3 className="font-display text-4xl md:text-[2.75rem] leading-tight tracking-tight text-ink">{project.title}</h3>
				<RichText text={project.description} highlight className="mt-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300 max-w-3xl" />
				<Results items={project.achievements} />
				<ul className="mt-6 flex flex-wrap gap-1.5">
					{project.technologies.map((t) => (
						<li key={t} className="chip border border-ink/20 text-zinc-600 dark:text-zinc-300">
							{t}
						</li>
					))}
				</ul>
				<div className="mt-7">
					<Links project={project} />
				</div>
			</div>
		</article>
	);
}

function ProjectCard({ project, index }) {
	const ref = useFadeIn(index * 60);
	return (
		<article ref={ref} className="fade-up drafted plate flex flex-col p-6">
			<div className="flex items-center justify-between gap-3 font-mono text-[11px] tracking-[0.14em] uppercase">
				<span className="text-accent font-semibold">{proto(index + 1)}</span>
				<span className="text-zinc-500">{project.is_ongoing ? "in service" : period(project)}</span>
			</div>
			<h3 className="mt-3 font-display text-[1.7rem] leading-tight text-ink">{project.title}</h3>
			<RichText text={project.description} highlight maxItems={3} className="mt-3 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400" />
			{project.achievements?.[0] && <p className="mt-4 text-sm text-ink">✓ {project.achievements[0]}</p>}
			<ul className="mt-4 flex flex-wrap gap-1.5">
				{project.technologies.slice(0, 5).map((t) => (
					<li key={t} className="chip border border-ink/20 text-zinc-600 dark:text-zinc-300">
						{t}
					</li>
				))}
				{project.technologies.length > 5 && <li className="chip text-zinc-400">+{project.technologies.length - 5}</li>}
			</ul>
			<div className="mt-5 pt-4 border-t border-ink/15">
				<Links project={project} compact />
			</div>
		</article>
	);
}

// Size the grid to the number of cards so one or two don't sit in a narrow column.
const gridCols = (n) => (n === 1 ? "grid-cols-1" : n === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3");

export default function Projects() {
	const { data: projects, loading, error } = useFetch(getProjects);

	// Ongoing work first, then newest.
	const sorted = (projects || [])
		.slice()
		.sort(
			(a, b) =>
				Number(b.is_ongoing) - Number(a.is_ongoing) ||
				new Date(b.start_date || b.created_at || 0) - new Date(a.start_date || a.created_at || 0),
		);
	const [featured, ...rest] = sorted;

	return (
		<section id="projects" className="py-24 px-6 max-w-6xl mx-auto">
			<SheetHeader
				no="05"
				mark="P"
				kicker="Prototypes"
				title="Built on my own bench"
				intro="Solo builds where I own every layer, from schema to deploy."
			/>

			{loading ? (
				<div className="space-y-6">
					<Skeleton className="h-72 w-full" />
					<Skeleton className="h-56 w-full md:w-1/2" />
				</div>
			) : !featured ? (
				<SectionStatus error={error} empty="No projects added yet." />
			) : (
				<>
					<FeaturedProject project={featured} />
					{rest.length > 0 && (
						<div className={`grid ${gridCols(rest.length)} gap-8`}>
							{rest.map((p, i) => (
								<ProjectCard key={p._id} project={p} index={i} />
							))}
						</div>
					)}
				</>
			)}
		</section>
	);
}

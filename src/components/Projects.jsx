import { useFetch } from "../hooks/useFetch";
import { useFadeIn } from "../hooks/useFadeIn";
import { getProjects } from "../services/api";
import { Skeleton } from "./Skeleton";
import { SectionStatus } from "./SectionStatus";
import { RichText } from "./RichText";

// Size the grid to the number of cards so one or two don't sit in a narrow column.
const GRID_COLS = {
	1: "grid-cols-1",
	2: "grid-cols-1 md:grid-cols-2",
};
const gridCols = n => GRID_COLS[n] || "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

function FeaturedProject({ project }) {
	const ref = useFadeIn(100);
	return (
		<div
			ref={ref}
			className="fade-up bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-8 mb-8 card-hover relative overflow-hidden"
		>
			{/* Background accent */}
			<div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

			<div className="flex flex-wrap items-start gap-3 mb-4">
				<span className="chip bg-accent/10 text-accent text-xs py-0.5 px-2.5">
					Featured
				</span>
				{project.project_type && (
					<span className="chip bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs py-0.5 px-2.5">
						{project.project_type}
					</span>
				)}
				{project.is_ongoing && (
					<span className="chip bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs py-0.5 px-2.5">
						Active
					</span>
				)}
			</div>

			<h3 className="font-display text-2xl md:text-3xl text-zinc-800 dark:text-zinc-100 mb-3 tracking-tight">
				{project.title}
			</h3>
			<RichText
				text={project.description}
				className="text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5 max-w-3xl"
			/>

			{/* Achievements */}
			{project.achievements?.length > 0 && (
				<div className="flex flex-wrap gap-2 mb-5">
					{project.achievements.map((a) => (
						<span
							key={a}
							className="text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1"
						>
							🏆 {a}
						</span>
					))}
				</div>
			)}

			<div className="flex flex-wrap gap-2 mb-6">
				{project.technologies.map((t) => (
					<span
						key={t}
						className="chip bg-accent/10 text-accent text-xs py-0.5 px-2.5"
					>
						{t}
					</span>
				))}
			</div>

			<div className="flex gap-3">
				{project.repository_link && (
					<a
						href={project.repository_link}
						target="_blank"
						rel="noreferrer"
						className="px-5 py-2.5 bg-zinc-800 dark:bg-zinc-700 text-white text-sm font-medium rounded-xl hover:bg-zinc-900 dark:hover:bg-zinc-600 transition-colors btn-click"
					>
						View Source ↗
					</a>
				)}
				{project.live_demo_link && (
					<a
						href={project.live_demo_link}
						target="_blank"
						rel="noreferrer"
						className="px-5 py-2.5 bg-accent text-white text-sm font-medium rounded-xl hover:bg-accent-hover transition-colors btn-click shadow-md shadow-accent/20"
					>
						Live Demo ↗
					</a>
				)}
			</div>
		</div>
	);
}

function ProjectCard({ project, index }) {
	const ref = useFadeIn(index * 80);
	return (
		<div
			ref={ref}
			className="fade-up bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-6 card-hover flex flex-col"
		>
			<div className="flex items-start justify-between mb-3">
				<span className="text-2xl">
					{project.project_type === "Open Source" ? "⚡" : "🔒"}
				</span>
				<div className="flex gap-2">
					{project.repository_link && (
						<a
							href={project.repository_link}
							target="_blank"
							rel="noreferrer"
							className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-100 transition-colors text-sm"
						>
							↗
						</a>
					)}
					{project.live_demo_link && (
						<a
							href={project.live_demo_link}
							target="_blank"
							rel="noreferrer"
							className="w-8 h-8 flex items-center justify-center rounded-lg bg-accent/10 text-accent hover:bg-accent hover:text-white transition-colors text-sm"
						>
							▶
						</a>
					)}
				</div>
			</div>

			<h3 className="font-semibold text-zinc-800 dark:text-zinc-100 mb-2">
				{project.title}
			</h3>
			<RichText
				text={project.description}
				maxItems={3}
				className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4 flex-1 max-w-3xl"
			/>

			{project.achievements?.length > 0 && (
				<p className="text-xs text-accent mb-3">
					🏆 {project.achievements[0]}
				</p>
			)}

			<div className="flex flex-wrap gap-1.5">
				{project.technologies.slice(0, 4).map((t) => (
					<span
						key={t}
						className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-lg px-2 py-0.5"
					>
						{t}
					</span>
				))}
				{project.technologies.length > 4 && (
					<span className="text-xs text-zinc-400">
						+{project.technologies.length - 4}
					</span>
				)}
			</div>
		</div>
	);
}

export default function Projects() {
	const { data: projects, loading, error } = useFetch(getProjects);
	const titleRef = useFadeIn(0);
	const sortedProjects =
		projects
			?.slice()
			.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)) ||
		[];

	const [featured, ...rest] = sortedProjects;
	return (
		<section id="projects" className="py-24 px-6 max-w-6xl mx-auto">
			<div ref={titleRef} className="fade-up mb-16">
				<p className="section-label">/projects</p>
				<h2 className="font-display text-4xl md:text-5xl text-zinc-800 dark:text-zinc-100 tracking-tight">
					Things I've built
				</h2>
			</div>

			{loading ? (
				<div className="space-y-6">
					<Skeleton className="h-64 w-full" />
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
						{[1, 2, 3].map((i) => (
							<Skeleton key={i} className="h-48" />
						))}
					</div>
				</div>
			) : !featured ? (
				<SectionStatus error={error} empty="No projects added yet." />
			) : (
				<>
					{featured && <FeaturedProject project={featured} />}
					<div className={`grid ${gridCols(rest.length)} gap-6`}>
						{rest.map((p, i) => (
							<ProjectCard key={p._id} project={p} index={i} />
						))}
					</div>
				</>
			)}
		</section>
	);
}

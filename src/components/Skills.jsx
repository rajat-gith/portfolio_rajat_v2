import { useFetch } from "../hooks/useFetch";
import { useFadeIn } from "../hooks/useFadeIn";
import { getSkills } from "../services/api";
import { Skeleton } from "./Skeleton";
import { SectionStatus } from "./SectionStatus";

const LEVEL_COLORS = {
	Expert: "bg-accent/15 text-accent border border-accent/25",
	Proficient:
		"bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800",
	Intermediate:
		"bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700",
};

const LEVEL_MAP = {
	Expert: "Expert",
	Advanced: "Expert",
	Intermediate: "Proficient",
	Beginner: "Intermediate",
};

const LEVEL_DOT = {
	Expert: "bg-accent",
	Proficient: "bg-blue-500",
	Intermediate: "bg-zinc-400",
};

// const CATEGORY_MAP = {
// 	Programming: "Backend",
// 	Technical: "Backend",

// 	Design: "Frontend",
// 	Creative: "Frontend",

// 	Analytical: "Languages",

// 	Marketing: "Infrastructure",
// 	Management: "Infrastructure",
// 	Communication: "Infrastructure",

// 	Other: "Infrastructure",
// };

const CATEGORY_ORDER = [
	"Programming",
	"Technical",
	"Design",
	"Creative",
	"Marketing",
	"Management",
	"Communication",
	"Other",
];
function SkillGroup({ category, skills, index }) {
	const ref = useFadeIn(index * 80);
	return (
		<div ref={ref} className="fade-up">
			<h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4">
				{category}
			</h3>

			<div className="flex flex-wrap gap-2">
				{skills.map((skill) => {
					const level = LEVEL_MAP[skill.level] || "Intermediate";

					return (
						<div
							key={skill._id}
							className={`chip gap-1.5 text-sm py-1.5 px-3 rounded-xl font-medium ${LEVEL_COLORS[level]}`}
							title={skill.level}
						>
							<span
								className={`w-1.5 h-1.5 rounded-full ${LEVEL_DOT[level]}`}
							/>
							{skill.name}
						</div>
					);
				})}
			</div>
		</div>
	);
}

export default function Skills() {
	const { data: skills, loading, error } = useFetch(getSkills);
	const titleRef = useFadeIn(0);

	// Known categories first (in CATEGORY_ORDER), then any others the CMS returns.
	const categories = [
		...CATEGORY_ORDER,
		...new Set((skills || []).map((s) => s.category).filter((c) => !CATEGORY_ORDER.includes(c))),
	];
	const grouped = categories.reduce((acc, cat) => {
		const group = skills?.filter((s) => s.category === cat) || [];
		if (group.length) acc[cat] = group;
		return acc;
	}, {});

	return (
		<section id="skills" className="py-24 px-6 max-w-6xl mx-auto">
			<div ref={titleRef} className="fade-up mb-16">
				<p className="section-label">/skills</p>
				<h2 className="font-display text-4xl md:text-5xl text-zinc-800 dark:text-zinc-100 tracking-tight">
					What I work with
				</h2>
			</div>

			{/* Legend */}
			<div className="flex gap-5 mb-10 text-xs text-zinc-500 dark:text-zinc-400">
				{Object.entries(LEVEL_DOT).map(([level, cls]) => (
					<div key={level} className="flex items-center gap-1.5">
						<span className={`w-2 h-2 rounded-full ${cls}`} />
						{level}
					</div>
				))}
			</div>

			{loading ? (
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
					{[1, 2, 3, 4].map((i) => (
						<Skeleton key={i} className="h-32" />
					))}
				</div>
			) : !skills?.length ? (
				<SectionStatus error={error} empty="No skills added yet." />
			) : (
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
					{Object.entries(grouped).map(([cat, skillList], i) => (
						<SkillGroup
							key={cat}
							category={cat}
							skills={skillList}
							index={i}
						/>
					))}
				</div>
			)}
		</section>
	);
}

import { useEffect, useState } from "react";
import { useFetch } from "../hooks/useFetch";
import { useFadeIn } from "../hooks/useFadeIn";
import { getBlogs } from "../services/api";
import { Skeleton } from "./Skeleton";
import { SectionStatus } from "./SectionStatus";
import { SheetHeader } from "./Sheet";
import { formatLongDate as formatDate } from "../utils/date";

function BlogModal({ blog, onClose }) {
	useEffect(() => {
		const onKey = (e) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [onClose]);

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
			onClick={onClose}
		>
			<div
				className="plate max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl"
				role="dialog"
				aria-modal="true"
				aria-label={blog.title}
				onClick={(e) => e.stopPropagation()}
			>
				{blog.cover_image && (
					<img
						src={blog.cover_image}
						alt={blog.title}
						className="w-full h-48 object-cover"
					/>
				)}
				<div className="p-8">
					<div className="flex flex-wrap gap-2 mb-4">
						{blog.tags.map((t) => (
							<span
								key={t}
								className="chip border border-ink/20 text-zinc-500"
							>
								#{t}
							</span>
						))}
					</div>
					<h2 className="font-display text-3xl md:text-4xl text-ink mb-2 tracking-tight">
						{blog.title}
					</h2>
					<p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
						{[blog.author_name && `By ${blog.author_name}`, formatDate(blog.published_at)]
							.filter(Boolean)
							.join(" · ")}
					</p>
					<div
						className="prose dark:prose-invert prose-sm max-w-none text-zinc-700 dark:text-zinc-300"
						dangerouslySetInnerHTML={{ __html: blog.content }}
					/>
					<button
						onClick={onClose}
						className="mt-8 btn-line"
					>
						← Close
					</button>
				</div>
			</div>
		</div>
	);
}

function FeaturedBlog({ blog, onClick }) {
	const ref = useFadeIn(100);
	return (
		<div
			ref={ref}
			className="fade-up drafted plate overflow-hidden cursor-pointer mb-8 group"
			onClick={onClick}
			onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onClick())}
			role="button"
			tabIndex={0}
		>
			{blog.cover_image && (
				<img
					src={blog.cover_image}
					alt={blog.title}
					className="w-full h-52 object-cover"
				/>
			)}
			<div className="p-7 md:p-9 grid md:grid-cols-[1fr_auto] gap-6 items-end">
				<div>
					<p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
						Latest entry · {formatDate(blog.published_at)}
					</p>
					<h3 className="mt-2 font-display text-4xl md:text-5xl leading-tight tracking-tight text-ink group-hover:text-accent transition-colors">
						{blog.title}
					</h3>
					<div className="mt-4 flex flex-wrap gap-1.5">
						{blog.tags.slice(0, 3).map((t) => (
							<span key={t} className="chip border border-ink/20 text-zinc-500">
								#{t}
							</span>
						))}
					</div>
				</div>
				<span className="btn-line">Read the note →</span>
			</div>
		</div>
	);
}

function BlogCard({ blog, index, onClick }) {
	const ref = useFadeIn(index * 80);
	return (
		<div
			ref={ref}
			className="fade-up drafted plate p-6 cursor-pointer"
			onClick={onClick}
			onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onClick())}
			role="button"
			tabIndex={0}
		>
			<div className="flex flex-wrap gap-1.5 mb-3">
				{blog.tags.slice(0, 2).map((t) => (
					<span
						key={t}
						className="chip border border-ink/20 text-zinc-500"
					>
						#{t}
					</span>
				))}
			</div>
			<h3 className="font-display text-2xl text-ink mb-2 leading-snug">
				{blog.title}
			</h3>
			<p className="text-xs text-zinc-500 dark:text-zinc-400">
				{formatDate(blog.published_at)}
			</p>
		</div>
	);
}

export default function Blogs() {
	const { data: allBlogs, loading, error } = useFetch(getBlogs);
	const [selected, setSelected] = useState(null);

	// The public endpoint also returns drafts, so only show published posts.
	const blogs = (allBlogs || [])
		.filter((b) => b.is_published)
		.sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));
	const [featured, ...rest] = blogs;

	return (
		<section id="blogs" className="py-24 px-6 max-w-6xl mx-auto">
			<SheetHeader
				no="09"
				mark="N"
				kicker="Field notes"
				title="Notes from the workshop"
			/>

			{loading ? (
				<div className="space-y-4">
					<Skeleton className="h-64 w-full" />
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Skeleton className="h-40" />
						<Skeleton className="h-40" />
					</div>
				</div>
			) : !featured ? (
				<SectionStatus error={error} empty="No posts published yet." />
			) : (
				<>
					{featured && (
						<FeaturedBlog
							blog={featured}
							onClick={() => setSelected(featured)}
						/>
					)}
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						{rest.map((b, i) => (
							<BlogCard
								key={b._id}
								blog={b}
								index={i}
								onClick={() => setSelected(b)}
							/>
						))}
					</div>
				</>
			)}

			{selected && (
				<BlogModal blog={selected} onClose={() => setSelected(null)} />
			)}
		</section>
	);
}

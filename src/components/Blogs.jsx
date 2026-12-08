import { useState } from "react";
import { useFetch } from "../hooks/useFetch";
import { useFadeIn } from "../hooks/useFadeIn";
import { getBlogs } from "../services/api";
import { Skeleton } from "./Skeleton";
import { SectionStatus } from "./SectionStatus";
import { formatLongDate as formatDate } from "../utils/date";

function BlogModal({ blog, onClose }) {
	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
			onClick={onClose}
		>
			<div
				className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl"
				onClick={(e) => e.stopPropagation()}
			>
				{blog.cover_image && (
					<img
						src={blog.cover_image}
						alt={blog.title}
						className="w-full h-48 object-cover rounded-t-2xl"
					/>
				)}
				<div className="p-8">
					<div className="flex flex-wrap gap-2 mb-4">
						{blog.tags.map((t) => (
							<span
								key={t}
								className="chip bg-accent/10 text-accent text-xs py-0.5 px-2.5"
							>
								{t}
							</span>
						))}
					</div>
					<h2 className="font-display text-2xl md:text-3xl text-zinc-800 dark:text-zinc-100 mb-2 tracking-tight">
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
						className="mt-8 px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl text-sm font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors btn-click"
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
			className="fade-up bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl overflow-hidden card-hover cursor-pointer mb-8"
			onClick={onClick}
		>
			{blog.cover_image && (
				<img
					src={blog.cover_image}
					alt={blog.title}
					className="w-full h-52 object-cover"
				/>
			)}
			<div className="p-7">
				<div className="flex items-center gap-2 mb-3">
					<span className="chip bg-accent/10 text-accent text-xs py-0.5 px-2.5">
						Featured
					</span>
					{blog.tags.slice(0, 2).map((t) => (
						<span
							key={t}
							className="chip bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs py-0.5 px-2.5"
						>
							{t}
						</span>
					))}
				</div>
				<h3 className="font-display text-xl md:text-2xl text-zinc-800 dark:text-zinc-100 mb-2 tracking-tight">
					{blog.title}
				</h3>
				<p className="text-xs text-zinc-500 dark:text-zinc-400">
					{formatDate(blog.published_at)}
				</p>
			</div>
		</div>
	);
}

function BlogCard({ blog, index, onClick }) {
	const ref = useFadeIn(index * 80);
	return (
		<div
			ref={ref}
			className="fade-up bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-6 card-hover cursor-pointer"
			onClick={onClick}
		>
			<div className="flex flex-wrap gap-1.5 mb-3">
				{blog.tags.slice(0, 2).map((t) => (
					<span
						key={t}
						className="chip bg-accent/10 text-accent text-xs py-0.5 px-2.5"
					>
						{t}
					</span>
				))}
			</div>
			<h3 className="font-semibold text-zinc-800 dark:text-zinc-100 mb-2 leading-snug">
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
	const titleRef = useFadeIn(0);

	// The public endpoint also returns drafts, so only show published posts.
	const blogs = (allBlogs || [])
		.filter((b) => b.is_published)
		.sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));
	const [featured, ...rest] = blogs;

	return (
		<section id="blogs" className="py-24 px-6 max-w-6xl mx-auto">
			<div ref={titleRef} className="fade-up mb-16">
				<p className="section-label">/blog</p>
				<h2 className="font-display text-4xl md:text-5xl text-zinc-800 dark:text-zinc-100 tracking-tight">
					Writing
				</h2>
			</div>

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

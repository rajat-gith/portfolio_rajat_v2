import { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import { useScrollSpy } from "../hooks/useScrollSpy";

const NAV_LINKS = [
	{ href: "#about", label: "About" },
	{ href: "#experience", label: "Experience" },
	{ href: "#skills", label: "Skills" },
	{ href: "#projects", label: "Projects" },
	{ href: "#education", label: "Education" },
	{ href: "#extras", label: "More" },
	{ href: "#blogs", label: "Blog" },
	{ href: "#game", label: "Play" },
	{ href: "#contact", label: "Contact" },
];

const SECTION_IDS = NAV_LINKS.map((l) => l.href.slice(1));

export default function Navbar() {
	const { dark, toggle } = useTheme();
	const [menuOpen, setMenuOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const activeSection = useScrollSpy(SECTION_IDS);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 20);
		window.addEventListener("scroll", onScroll);
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return (
		<nav
			className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
				scrolled
					? "bg-light-bg/90 dark:bg-dark-bg/90 backdrop-blur-xl border-b border-light-border dark:border-dark-border shadow-sm"
					: "bg-transparent"
			}`}
			style={{ height: "64px" }}
		>
			<div className="max-w-6xl mx-auto h-full flex items-center justify-between px-6">
				{/* Logo */}
				<a
					href="#about"
					className="font-display text-xl tracking-tight text-zinc-800 dark:text-zinc-100 hover:text-accent transition-colors"
					onClick={() => setMenuOpen(false)}
				>
					Rajat<span className="text-accent italic">.</span>
				</a>

				{/* Desktop links */}
				<div className="hidden md:flex items-center gap-1">
					{NAV_LINKS.map((link) => (
						<a
							key={link.href}
							href={link.href}
							className={`text-xs font-medium tracking-wider uppercase px-3 py-1.5 rounded-lg transition-colors duration-200 ${
								activeSection === link.href.slice(1)
									? "text-accent bg-accent/10"
									: "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
							}`}
						>
							{link.label}
						</a>
					))}
				</div>

				{/* Actions */}
				<div className="flex items-center gap-2">
					<button
						onClick={toggle}
						className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 transition-colors btn-click"
						aria-label="Toggle theme"
					>
						{dark ? "☀️" : "🌙"}
					</button>

					{/* Hamburger */}
					<button
						className="md:hidden w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 btn-click"
						onClick={() => setMenuOpen((o) => !o)}
						aria-label="Toggle menu"
					>
						{menuOpen ? "✕" : "☰"}
					</button>
				</div>
			</div>

			{/* Mobile menu */}
			{menuOpen && (
				<div className="md:hidden absolute top-16 left-0 right-0 bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border py-3 shadow-lg">
					{NAV_LINKS.map((link) => (
						<a
							key={link.href}
							href={link.href}
							onClick={() => setMenuOpen(false)}
							className={`block px-6 py-3 text-sm font-medium transition-colors ${
								activeSection === link.href.slice(1)
									? "text-accent"
									: "text-zinc-600 dark:text-zinc-400"
							}`}
						>
							{link.label}
						</a>
					))}
				</div>
			)}
		</nav>
	);
}

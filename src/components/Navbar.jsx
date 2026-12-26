import { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import { useScrollSpy } from "../hooks/useScrollSpy";
import { ME } from "../story/story";

const NAV_LINKS = [
	{ href: "#about", label: "Index", no: "00" },
	{ href: "#story", label: "Story", no: "01" },
	{ href: "#experience", label: "Work", no: "04" },
	{ href: "#projects", label: "Builds", no: "05" },
	{ href: "#skills", label: "Systems", no: "06" },
	{ href: "#education", label: "Record", no: "07" },
	{ href: "#blogs", label: "Notes", no: "09" },
	{ href: "#game", label: "Play", no: "10" },
	{ href: "#contact", label: "Contact", no: "11" },
];

const SECTION_IDS = NAV_LINKS.map((l) => l.href.slice(1));

// Light switch for the workshop: a small toggle, not an emoji.
function LightsSwitch({ dark, toggle }) {
	return (
		<button
			onClick={toggle}
			className="group flex items-center gap-2 h-9 px-2.5 border border-ink/30 hover:border-accent transition-colors"
			style={{ borderRadius: 3 }}
			aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
			title={dark ? "Lights on" : "Lights off"}
		>
			<span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 group-hover:text-accent">
				Lights
			</span>
			<span className="relative w-8 h-4 rounded-full border border-ink/50">
				<span
					className={`absolute top-[2px] w-2.5 h-2.5 rounded-full transition-all duration-300 ${
						dark ? "left-[3px] bg-zinc-500" : "left-[17px] bg-gold"
					}`}
				/>
			</span>
		</button>
	);
}

export default function Navbar() {
	const { dark, toggle } = useTheme();
	const [menuOpen, setMenuOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const activeSection = useScrollSpy(SECTION_IDS);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 20);
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return (
		<nav
			className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
				scrolled || menuOpen
					? "bg-light-bg/90 dark:bg-dark-bg/90 backdrop-blur-md border-b border-ink/15"
					: "bg-transparent border-b border-transparent"
			}`}
			style={{ height: "64px" }}
		>
			<div className="max-w-6xl mx-auto h-full flex items-center justify-between gap-4 px-6">
				<a href="#about" className="group flex items-center gap-2.5" onClick={() => setMenuOpen(false)} aria-label={`${ME.name}, back to top`}>
					<span className="grid place-items-center w-9 h-9 rounded-full border-[1.5px] border-ink/70 font-mono text-[10px] font-semibold tracking-wider text-ink group-hover:border-accent group-hover:text-accent transition-colors">
						{ME.initials}
					</span>
					<span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 leading-tight">
						{ME.short}
						<br />
						<span className="text-accent">{ME.build}</span>
					</span>
				</a>

				<div className="hidden lg:flex items-center">
					{NAV_LINKS.map((link) => {
						const active = activeSection === link.href.slice(1);
						return (
							<a
								key={link.href}
								href={link.href}
								aria-current={active ? "true" : undefined}
								className={`relative px-2.5 xl:px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
									active ? "text-accent" : "text-zinc-500 hover:text-ink"
								}`}
							>
								<span className={`mr-1 text-[9px] ${active ? "" : "opacity-50"}`}>{link.no}</span>
								{link.label}
								<span className={`absolute left-2.5 right-2.5 -bottom-0.5 h-px bg-accent transition-transform origin-left ${active ? "scale-x-100" : "scale-x-0"}`} />
							</a>
						);
					})}
				</div>

				<div className="flex items-center gap-2">
					<LightsSwitch dark={dark} toggle={toggle} />
					<button
						className="lg:hidden h-9 px-3 border border-ink/30 font-mono text-[11px] uppercase tracking-[0.12em] text-ink"
						style={{ borderRadius: 3 }}
						onClick={() => setMenuOpen((o) => !o)}
						aria-label="Toggle menu"
						aria-expanded={menuOpen}
					>
						{menuOpen ? "Close" : "Sheets"}
					</button>
				</div>
			</div>

			{menuOpen && (
				<div className="lg:hidden absolute top-16 left-0 right-0 bg-light-bg dark:bg-dark-bg border-b border-ink/20 py-2 shadow-lg">
					{NAV_LINKS.map((link) => (
						<a
							key={link.href}
							href={link.href}
							onClick={() => setMenuOpen(false)}
							className={`flex items-center gap-4 px-6 py-3 font-mono text-[13px] uppercase tracking-[0.12em] ${
								activeSection === link.href.slice(1) ? "text-accent" : "text-zinc-600 dark:text-zinc-400"
							}`}
						>
							<span className="text-[10px] opacity-60 w-5">{link.no}</span>
							{link.label}
						</a>
					))}
				</div>
			)}
		</nav>
	);
}

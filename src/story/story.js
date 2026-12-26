// ─── The build log ────────────────────────────────────────────────────────────
// Everything personal lives here, so the story can be edited without touching
// components. Professional details (roles, projects, skills, education, awards)
// still come from the CMS.

export const ME = {
	name: 'Rajat Kumar Nayak',
	short: 'Rajat',
	initials: 'RKN',
	build: 'MK-V',
	tagline:
		'I build the parts nobody sees and everybody depends on: APIs, integrations, and the pipelines that keep them honest.',
}

// Hero spec plate. Numbers come from shipped work (see the Work section).
export const SPECS = [
	{ value: '2+ yrs', label: 'shipping backend systems to production' },
	{ value: '95%', label: 'faster tenant onboarding: 2 days → 30 min' },
	{ value: '~50%', label: 'faster API responses with Redis and query tuning' },
	{ value: '~35%', label: 'fewer recurring production incidents' },
]

// Margin notes pointing at the 3D builder in the hero.
export const HERO_NOTES = [
	{ text: 'the developer, current build', at: 'head' },
	{ text: 'bracelet stays on. non-negotiable.', at: 'wrist' },
	{ text: 'armor not included. scroll to build →', at: 'feet' },
]

export const CHAPTERS = [
	{
		id: 'mk1',
		mark: 'MK-I',
		years: '2018 – 2020',
		place: 'Class 11 & 12',
		title: 'The fork in the road',
		body: [
			'Class 11 put a fork in the road: biology on one side, computer science on the other. I took computer science, by choice and not by default. I didn’t want to memorise how things work. I wanted to build them.',
			'Python was the first language I met, and it reeled me in. A few lines and something happened on screen. By the end of Class 12 I was plotting charts with matplotlib and pushing data around with pandas, and I was hooked for good.',
		],
		note: 'it started with one import',
	},
	{
		id: 'mk2',
		mark: 'MK-II',
		years: '2020 – 2024',
		place: 'B.Tech, VSSUT Burla',
		title: 'The parts bin',
		body: [
			'Undergrad was a parts bin and I wanted every part. Android, then Flutter. ROS and 3D simulation for robots that had to survive the real world. Figma, Photoshop and Illustrator, because good work should look as good as it runs.',
			'Not everything stuck. Everything taught me something. The robotics took me to the pre-finals of e-Yantra, IIT Bombay’s national robotics challenge.',
		],
		note: 'run before you can walk',
		// Bill of materials for the exploded drawing
		parts: [
			{ part: 'Python', use: 'data, scripts, first love', note: 'since Class 11' },
			{ part: 'Android · Flutter', use: 'mobile apps', note: 'top 5 in India, GDSC Study Jams' },
			{ part: 'ROS · 3D simulation', use: 'robots in sim, then for real', note: 'e-Yantra pre-finals' },
			{ part: 'Figma · Ps · Ai', use: 'UI and graphics', note: 'design is part of the build' },
			{ part: 'Node · React · SQL', use: 'web and backend', note: 'became the day job' },
		],
	},
	{
		id: 'mk3',
		mark: 'MK-III',
		years: 'all along',
		place: 'off the clock',
		title: 'Off the clock',
		body: [
			'Some of the best training didn’t happen at a desk. I organised college fests, where a crowd is the hardest production environment there is. I played football whenever there was a pitch. And I stayed with Scouts & Guides all the way to the Rajya Puraskar.',
			'Teams, deadlines, and staying calm when things break. Same skills, different field.',
		],
		note: 'leadership is also a stack',
		stamps: [
			{ title: 'Rajya Puraskar', sub: 'Bharat Scouts & Guides', kind: 'badge' },
			{ title: 'Fest crew', sub: 'organiser, college fests', kind: 'ticket' },
			{ title: 'Football', sub: 'any pitch, any time', kind: 'ball' },
		],
	},
]

// Each role in the Work section adds a plate to the builder's armor, oldest
// first. With five roles each gets one; with more or fewer they are shared out.
export const PLATES = ['Boots', 'Gauntlets', 'Arm & leg plates', 'Chest & reactor', 'Helmet']

export const PLATE_NOTES = {
	Boots: 'first flight',
	Gauntlets: 'steadier hands',
	'Arm & leg plates': 'carrying more load',
	'Chest & reactor': 'the heart of it',
	Helmet: 'suit sealed',
}

// The last line of the commit log. Translation shows underneath.
export const FINAL_COMMIT = {
	line: 'Ek baar jo maine commit kar diya, uske baad toh main khud ki bhi nahi sunta.',
	translation: 'Once I commit, I don’t even listen to myself.',
}

// ─── Config ──────────────────────────────────────────────────────────────────
// The browser only talks to this site's own /api routes. They add the CMS key
// and secret on the server (api/_lib/cms-proxy.js), so no credential is ever
// part of this bundle. Never read CMS_* values here.
const CMS_URL = "/api/cms";
const ASK_URL = "/api/ask";

// A little longer than the server's own 55s limit, so its clearer 504 usually
// arrives first. The CMS can take up to a minute to wake from a cold start.
const TIMEOUT_MS = 65000;

// A build-time yes/no from vite.config.js: is the CMS set up on the server?
export const isApiConfigured = __CMS_CONFIGURED__;

if (!isApiConfigured) {
	console.warn(
		"[api] CMS API is not configured. Set CMS_BASE_URL, CMS_API_KEY and " +
			"CMS_API_SECRET in .env (or in Vercel's environment variables), then " +
			"restart the dev server or redeploy.",
	);
}

// ─── Core Fetcher ─────────────────────────────────────────────────────────────
// All API calls go through here. Resolves to { data, error } and never throws.
// Identical in-flight/successful requests are shared, so two sections asking
// for the same module (e.g. Hero + Contact → socialProfile) hit the API once.
const cache = new Map();

// Resolves to { data, error, status, retryAfterSeconds } and never throws.
async function callApi(url, { method = "GET", body } = {}) {
	if (!isApiConfigured) {
		return { data: null, error: "CMS API is not configured", status: 0 };
	}

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

	try {
		const res = await fetch(url, {
			method,
			headers:
				body === undefined
					? { Accept: "application/json" }
					: { Accept: "application/json", "Content-Type": "application/json" },
			body: body === undefined ? undefined : JSON.stringify(body),
			signal: controller.signal,
		});

		const json = await res.json().catch(() => null);

		if (!res.ok) {
			const detail = json?.message || json?.error || res.statusText;
			const err = new Error(`API error ${res.status}: ${detail}`);
			err.status = res.status;
			err.retryAfterSeconds =
				Number(json?.retryAfterSeconds ?? res.headers.get("Retry-After")) || null;
			throw err;
		}

		// The backend may wrap data in { data: ... } or return it directly.
		const payload = json?.data !== undefined ? json.data : json;
		return { data: payload, error: null, status: res.status };
	} catch (err) {
		const timedOut = err.name === "AbortError";
		const message = timedOut ? `Request timed out after ${TIMEOUT_MS}ms` : err.message;
		console.error(`[api] ${method} ${url} failed:`, message);
		return {
			data: null,
			error: message,
			status: timedOut ? 408 : err.status ?? 0,
			retryAfterSeconds: err.retryAfterSeconds ?? null,
		};
	} finally {
		clearTimeout(timer);
	}
}

const request = (module) => callApi(`${CMS_URL}?m=${encodeURIComponent(module)}`);

// ─── Stale-while-revalidate ───────────────────────────────────────────────────
// The CMS runs on a free tier and can take up to a minute to wake up. The last
// good response for each module is kept in localStorage, so a returning
// visitor sees content at once while a fresh copy loads. When the fresh copy
// differs, subscribers (useFetch) re-read and the page updates in place.
const STORE_PREFIX = "cms:v1:";
const STORE_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

function readStored(module) {
	try {
		const raw = localStorage.getItem(STORE_PREFIX + module);
		if (!raw) return null;
		const { t, data } = JSON.parse(raw);
		return Date.now() - t < STORE_MAX_AGE_MS ? data : null;
	} catch {
		return null;
	}
}

function writeStored(module, data) {
	try {
		localStorage.setItem(STORE_PREFIX + module, JSON.stringify({ t: Date.now(), data }));
	} catch {
		/* storage full or unavailable: caching is best-effort */
	}
}

const listeners = new Set();
export const onCmsUpdate = (fn) => {
	listeners.add(fn);
	return () => listeners.delete(fn);
};

function apiFetch(module) {
	if (cache.has(module)) return cache.get(module);

	const stored = isApiConfigured ? readStored(module) : null;
	const network = request(module).then((res) => {
		if (res.error) {
			// Keep serving the stored copy if there is one; otherwise allow a retry.
			if (!stored) cache.delete(module);
			return res;
		}
		writeStored(module, res.data);
		if (stored) {
			if (JSON.stringify(stored) !== JSON.stringify(res.data)) {
				cache.set(module, Promise.resolve(res));
				listeners.forEach((fn) => fn(module));
			}
		}
		return res;
	});

	cache.set(
		module,
		stored ? Promise.resolve({ data: stored, error: null, status: 200, stale: true }) : network,
	);
	return cache.get(module);
}

// ─── Normalisers ──────────────────────────────────────────────────────────────
// The cms-backend public API returns camelCase, partly nested objects
// (e.g. experience.period.startDate, education.grades.value). Components use
// the flat shapes produced below, so payload changes only need fixing here.

const toArray = (v) => {
	if (Array.isArray(v)) return v.filter((x) => x !== null && x !== undefined && x !== "");
	if (typeof v === "string" && v.trim()) return v.split(",").map((s) => s.trim()).filter(Boolean);
	return [];
};

const asList = (payload) => (Array.isArray(payload) ? payload : payload ? [payload] : []);

// Projects use `id`; extras use `Id` on older backend deployments.
const withId = (item, i) => ({ ...item, _id: item._id ?? item.id ?? item.Id ?? `item-${i}` });

const mapList = (fn) => (res) =>
	res.data === null ? res : { ...res, data: asList(res.data).map((x, i) => fn(withId(x, i))) };

// GET /profile → { _id, first_name, last_name, about, profilePhoto, location:{country,state,city},
//                  email, phone, githubURL, linkedinURL, otherLinks, role }
// Note: `role` is the CMS account role (e.g. "admin"), not a job title.
function normalizeProfile(p) {
	return {
		_id: p._id,
		first_name: p.first_name ?? "",
		last_name: p.last_name ?? "",
		about: p.about ?? "",
		profilePhoto: p.profilePhoto || null,
		location: p.location && typeof p.location === "object" ? p.location : {},
		email: p.email || null,
		phone: p.phone || null,
		githubURL: p.githubURL || null,
		linkedinURL: p.linkedinURL || null,
	};
}

// GET /socialProfile → [{ isPublic, socials: { email, phone, github:{url}, linkedin:{url}, ... } }]
function normalizeSocial(list, profile) {
	const entries = asList(list);
	const entry = entries.find((e) => e.isPublic !== false) ?? entries[0];
	const s = entry?.socials ?? {};
	const url = (k) => s[k]?.url || null;
	return {
		other_url: s.other?.url || null,
		other_label: s.other?.platform || null,
		email: s.email || profile?.email || null,
		phone: s.phone || profile?.phone || null,
		github_url: url("github") || profile?.githubURL || null,
		linkedin_url: url("linkedin") || profile?.linkedinURL || null,
		twitter_url: url("twitter"),
		website_url: url("website"),
		medium_url: url("medium"),
		devto_url: url("devto"),
		youtube_url: url("youtube"),
		instagram_url: url("instagram"),
	};
}

// { title, company, location, employmentType, period:{startDate,endDate,ongoing}, description, technologiesUsed }
const normalizeExperience = (e) => ({
	_id: e._id,
	title: e.title ?? "",
	company: e.company ?? "",
	location: e.location ?? "",
	employment_type: e.employmentType ?? "",
	start_date: e.period?.startDate ?? null,
	end_date: e.period?.endDate ?? null,
	ongoing: Boolean(e.period?.ongoing),
	description: e.description ?? "",
	technologiesUsed: toArray(e.technologiesUsed),
});

// { name, level: Beginner|Intermediate|Advanced, category }
const normalizeSkill = (s) => ({
	_id: s._id,
	name: s.name ?? "",
	level: s.level ?? "",
	category: s.category || "Other",
});

// { id, title, description, technologies, projectType, repositoryLink, liveDemoLink,
//   achievements, duration:{startDate,endDate,isOngoing}, createdAt }
const normalizeProject = (p) => ({
	_id: p._id,
	title: p.title ?? "",
	description: p.description ?? "",
	project_type: p.projectType ?? "",
	role: p.role ?? "",
	team_size: Number(p.teamSize) || null,
	start_date: p.duration?.startDate ?? null,
	end_date: p.duration?.endDate ?? null,
	is_ongoing: Boolean(p.duration?.isOngoing),
	technologies: toArray(p.technologies),
	achievements: toArray(p.achievements),
	repository_link: p.repositoryLink || null,
	live_demo_link: p.liveDemoLink || null,
	created_at: p.createdAt ?? p.duration?.startDate ?? null,
});

// { title, content, tags, author:{name}, coverImage, isPublished, publishedAt, createdAt }
const normalizeBlog = (b) => ({
	_id: b._id,
	title: b.title ?? "",
	content: b.content ?? "",
	tags: toArray(b.tags),
	author_name: b.author?.name ?? "",
	cover_image: b.coverImage || null,
	is_published: Boolean(b.isPublished),
	published_at: b.publishedAt ?? b.createdAt ?? null,
});

// { courseName, institute, degree, periodOfCourse:{startDate,endDate,isOngoing},
//   courseworks, skills, grades:{type,value} }
const normalizeEducation = (e) => ({
	_id: e._id,
	degree: e.degree ?? "",
	course_name: e.courseName ?? "",
	institute: e.institute ?? "",
	start_date: e.periodOfCourse?.startDate ?? null,
	end_date: e.periodOfCourse?.endDate ?? null,
	is_ongoing: Boolean(e.periodOfCourse?.isOngoing),
	grade_type: e.grades?.type ?? "",
	grade_value: e.grades?.value ?? "",
	courseworks: toArray(e.courseworks),
	description: e.description ?? "",
});

// { name, issuingOrganization, issueDate, expirationDate, isExpired, credentialId, credentialURL }
const normalizeCertification = (c) => ({
	_id: c._id,
	name: c.name ?? "",
	issuer: c.issuingOrganization ?? "",
	date: c.issueDate ?? null,
	credential_url: c.credentialURL || null,
	is_expired: Boolean(c.isExpired),
});

// ── Extras (/extra/*): the backend returns DB rows converted to camelCase ──

// { title, issuer, dateReceived, description, certificateLink, category, location }
const normalizeAward = (a) => ({
	_id: a._id,
	title: a.title ?? "",
	issuer: a.issuer ?? "",
	date: a.dateReceived ?? null,
	description: a.description ?? "",
	link: a.certificateLink || null,
	category: a.category ?? "",
	location: a.location ?? "",
});

// { title, organization, position, startDate, endDate, isOngoing, description, location }
const normalizeExtracurricular = (e) => ({
	_id: e._id,
	title: e.title ?? "",
	organization: e.organization ?? "",
	position: e.position ?? "",
	start_date: e.startDate ?? null,
	end_date: e.endDate ?? null,
	is_ongoing: Boolean(e.isOngoing),
	description: e.description ?? "",
	location: e.location ?? "",
});

// { name, proficiency, certification }
const normalizeLanguage = (l) => ({
	_id: l._id,
	name: l.name ?? "",
	proficiency: l.proficiency ?? "",
	certification: l.certification ?? "",
});

// { title, description, category, icon }
const normalizeInterest = (i) => ({
	_id: i._id,
	title: i.title ?? "",
	description: i.description ?? "",
	category: i.category ?? "",
	icon: i.icon ?? "",
});

// { role, organization, cause, startDate, endDate, isOngoing, description, location, website }
const normalizeVolunteering = (v) => ({
	_id: v._id,
	role: v.role ?? "",
	organization: v.organization ?? "",
	cause: v.cause ?? "",
	start_date: v.startDate ?? null,
	end_date: v.endDate ?? null,
	is_ongoing: Boolean(v.isOngoing),
	description: v.description ?? "",
	location: v.location ?? "",
	website: v.website || null,
});

// ─── Public API Functions ─────────────────────────────────────────────────────
// Each function maps to  GET /api/cms?m=<module>, which the server forwards to
// GET <CMS_BASE_URL>/<module>. New modules must also be added to MODULES in
// api/_lib/cms-proxy.js.

export const getUserDetails = () =>
	apiFetch("profile").then((res) =>
		res.data ? { ...res, data: normalizeProfile(res.data) } : res,
	);

// Merges the social profile with contact links stored on the user profile, so
// contact details still show if /socialProfile is empty or fails.
export const getSocialProfiles = async () => {
	const [social, profile] = await Promise.all([apiFetch("socialProfile"), getUserDetails()]);
	if (social.error && !profile.data) return { data: null, error: social.error };
	return { data: normalizeSocial(social.data, profile.data), error: null };
};

export const getExperience = () => apiFetch("experience").then(mapList(normalizeExperience));
export const getSkills = () => apiFetch("skill").then(mapList(normalizeSkill));
export const getProjects = () => apiFetch("project").then(mapList(normalizeProject));
export const getBlogs = () => apiFetch("blog").then(mapList(normalizeBlog));
export const getEducation = () => apiFetch("education").then(mapList(normalizeEducation));
export const getCertifications = () => apiFetch("certification").then(mapList(normalizeCertification));
export const getVolunteering = () => apiFetch("extra/volunteering").then(mapList(normalizeVolunteering));
// "awardHonors": the documented "award-honors" returns 400 on backend versions
// before the public-API allowlist; this alias works on old and new versions.
export const getAwards = () => apiFetch("extra/awardHonors").then(mapList(normalizeAward));
export const getExtracurriculars = () => apiFetch("extra/extracurricular").then(mapList(normalizeExtracurricular));
export const getLanguages = () => apiFetch("extra/languages").then(mapList(normalizeLanguage));
export const getInterests = () => apiFetch("extra/interests").then(mapList(normalizeInterest));

// ─── Ask AI about the profile ─────────────────────────────────────────────────
// POST /api/ask  { question }. The server checks it, rate-limits it and
// forwards it to the CMS's /ai-copilot/ask, which proxies to the
// ai-portfolio-copilot RAG service. That service answers only from the
// profile's indexed data. Not cached: every question is a new call.

// Same limit as the server (ASK_MAX_LENGTH in api/_lib/cms-proxy.js).
export const ASK_MAX_LENGTH = 500;

// { answer, sources:[{section,title,snippet,relevance_score}], confidence, context_mode }
const normalizeAnswer = (a) => ({
	answer: typeof a?.answer === "string" ? a.answer : "",
	sources: asList(a?.sources).map((s) => ({
		section: s.section ?? "",
		title: s.title ?? "",
		snippet: s.snippet ?? "",
		score: typeof s.relevance_score === "number" ? s.relevance_score : null,
	})),
	// "grounded" or "low_confidence"
	lowConfidence: a?.confidence === "low_confidence",
});

// Resolves to { data, error, status, retryAfterSeconds }; data is normalised.
export async function askAboutUser(question) {
	const q = typeof question === "string" ? question.trim() : "";
	if (!q) return { data: null, error: "Please type a question.", status: 400 };
	if (q.length > ASK_MAX_LENGTH) {
		return { data: null, error: `Questions can be up to ${ASK_MAX_LENGTH} characters.`, status: 400 };
	}

	const res = await callApi(ASK_URL, { method: "POST", body: { question: q } });
	return res.data ? { ...res, data: normalizeAnswer(res.data) } : res;
}

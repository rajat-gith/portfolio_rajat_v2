// ─── CMS proxy (server side only) ────────────────────────────────────────────
// The browser never talks to the CMS directly. It calls this site's own routes:
//
//   GET  /api/cms?m=<module>   one public content module (profile, skill, …)
//   POST /api/ask              { question } for the "Ask VEDA" chat
//
// and this code adds the CMS key and secret on the server, so they are never
// shipped to visitors. It runs in two places:
//   • api/cms.js and api/ask.js: Vercel serverless functions (production)
//   • vite.config.js: the same routes on `npm run dev` and `npm run preview`
//
// The leading underscore in api/_lib keeps Vercel from turning this file into a
// function of its own. Never import it from src/.

// Modules the site reads. Anything else is refused, so the proxy can't be used
// to reach other CMS routes with your key.
export const MODULES = new Set([
	"profile",
	"socialProfile",
	"experience",
	"skill",
	"project",
	"blog",
	"education",
	"certification",
	"extra/volunteering",
	"extra/awardHonors",
	"extra/extracurricular",
	"extra/languages",
	"extra/interests",
]);

// Keep in sync with ASK_MAX_LENGTH in src/services/api.js.
export const ASK_MAX_LENGTH = 500;

// vercel.json gives the functions 60s. Give up on the CMS a little before that,
// so the visitor gets a clean 504 rather than a function that was cut off.
const MAX_UPSTREAM_MS = 55_000;

// Vercel's CDN keeps a copy for 5 minutes and may keep serving it for up to a
// day while it refreshes in the background, so most visitors never wait for a
// sleeping CMS. s-maxage applies to shared caches only, not to browsers.
const CDN_CACHE = "public, s-maxage=300, stale-while-revalidate=86400";
const NO_STORE = "no-store";

const MAX_BODY_BYTES = 8 * 1024;

// ─── Config ──────────────────────────────────────────────────────────────────
const usable = (v) => Boolean(v) && !/^YOUR_/i.test(v);

function readConfig(env) {
	const base = (env.CMS_BASE_URL || "").replace(/\/+$/, "");
	return {
		ready: usable(base) && usable(env.CMS_API_KEY) && usable(env.CMS_API_SECRET),
		base,
		askUrl: (env.CMS_ASK_URL || `${base.replace(/\/public$/i, "")}/ai-copilot/ask`).replace(
			/\/+$/,
			"",
		),
		headers: {
			Accept: "application/json",
			"X-API-Key": env.CMS_API_KEY,
			"X-API-Secret": env.CMS_API_SECRET,
		},
		timeoutMs: Math.min(Number(env.CMS_TIMEOUT_MS) || MAX_UPSTREAM_MS, MAX_UPSTREAM_MS),
	};
}

export const isCmsConfigured = (env) => readConfig(env).ready;

// ─── Rate limit for /api/ask ─────────────────────────────────────────────────
// Every question is a paid AI call. These counters live in memory, so they hold
// per running function instance: they slow a script down, but they are not a
// global cap. The CMS should still enforce its own limits and a spending cap.
const HOUR = 3_600_000;
const PER_VISITOR = [
	{ ms: 60_000, max: 6 }, // 6 questions a minute
	{ ms: HOUR, max: 30 }, // 30 an hour
];
const ALL_VISITORS = { ms: HOUR, max: 300 }; // per instance, per hour

const hitsByIp = new Map();
let allHits = [];

// Seconds until the window has room again, or 0 if it has room now.
function waitFor(times, { ms, max }, now) {
	const recent = times.filter((t) => now - t < ms);
	return recent.length >= max ? Math.max(1, Math.ceil((recent[0] + ms - now) / 1000)) : 0;
}

// Records the question and returns 0 if it may go ahead; otherwise returns the
// number of seconds to wait and records nothing.
function takeAskSlot(ip, now = Date.now()) {
	const mine = (hitsByIp.get(ip) || []).filter((t) => now - t < HOUR);
	allHits = allHits.filter((t) => now - t < ALL_VISITORS.ms);

	const wait = Math.max(
		...PER_VISITOR.map((w) => waitFor(mine, w, now)),
		waitFor(allHits, ALL_VISITORS, now),
	);
	if (wait) return wait;

	mine.push(now);
	allHits.push(now);
	hitsByIp.set(ip, mine);
	if (hitsByIp.size > 1000) {
		for (const [key, times] of hitsByIp) {
			if (now - times[times.length - 1] >= HOUR) hitsByIp.delete(key);
		}
	}
	return 0;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function reply(res, status, body, cache = NO_STORE, extraHeaders = {}) {
	res.statusCode = status;
	res.setHeader("Content-Type", "application/json; charset=utf-8");
	res.setHeader("Cache-Control", cache);
	res.setHeader("X-Content-Type-Options", "nosniff");
	for (const [name, value] of Object.entries(extraHeaders)) res.setHeader(name, value);
	res.end(JSON.stringify(body));
}

const httpError = (status, message) => Object.assign(new Error(message), { status });

// Vercel sets these headers itself, so visitors can't fake them there.
function clientIp(req) {
	const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0];
	return String(req.headers["x-real-ip"] || forwarded || req.socket?.remoteAddress || "unknown").trim();
}

// Browsers send Origin on every POST. Requiring it to match this site stops
// other websites from running the chat from their pages. (A script can still
// fake it, which is what the rate limit is for.)
function isSameOrigin(req) {
	const origin = req.headers.origin;
	const host = String(req.headers["x-forwarded-host"] || req.headers.host || "")
		.split(",")[0]
		.trim();
	if (!origin || !host) return false;
	try {
		return new URL(origin).host === host;
	} catch {
		return false;
	}
}

async function readJsonBody(req) {
	// Vercel parses JSON bodies itself (reading req.body throws on bad JSON);
	// the Vite dev server leaves the stream for us to read.
	let parsed;
	try {
		parsed = req.body;
	} catch {
		throw httpError(400, "Invalid JSON.");
	}

	if (parsed === undefined) {
		const chunks = [];
		let size = 0;
		for await (const chunk of req) {
			size += chunk.length;
			if (size > MAX_BODY_BYTES) throw httpError(413, "Request too large.");
			chunks.push(chunk);
		}
		parsed = Buffer.concat(chunks).toString("utf8");
	}

	if (Buffer.isBuffer(parsed)) parsed = parsed.toString("utf8");
	if (typeof parsed === "string") {
		if (parsed.length > MAX_BODY_BYTES) throw httpError(413, "Request too large.");
		try {
			parsed = parsed ? JSON.parse(parsed) : {};
		} catch {
			throw httpError(400, "Invalid JSON.");
		}
	}
	return parsed && typeof parsed === "object" ? parsed : {};
}

// Calls the CMS with the server's credentials. Resolves to
// { status, json, retryAfter } and never throws.
async function callCms(url, cfg, { method = "GET", body } = {}) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
	try {
		const res = await fetch(url, {
			method,
			headers:
				body === undefined ? cfg.headers : { ...cfg.headers, "Content-Type": "application/json" },
			body: body === undefined ? undefined : JSON.stringify(body),
			signal: controller.signal,
		});
		const text = await res.text();
		let json;
		try {
			json = JSON.parse(text);
		} catch {
			// e.g. the host's HTML error page while the CMS is starting up
			return {
				status: res.ok ? 502 : res.status,
				json: { message: `The CMS sent an unexpected response (${res.status}).` },
				retryAfter: res.headers.get("Retry-After"),
			};
		}
		return { status: res.status, json, retryAfter: res.headers.get("Retry-After") };
	} catch (err) {
		const timedOut = err.name === "AbortError";
		return {
			status: timedOut ? 504 : 502,
			json: { message: timedOut ? "The CMS took too long to respond." : "Couldn't reach the CMS." },
			retryAfter: null,
		};
	} finally {
		clearTimeout(timer);
	}
}

// ─── Routes ──────────────────────────────────────────────────────────────────
// GET /api/cms?m=<module>
export async function handleCms(req, res, env) {
	if (req.method !== "GET") {
		return reply(res, 405, { message: "Method not allowed." }, NO_STORE, { Allow: "GET" });
	}

	const module = new URL(req.url || "/", "http://localhost").searchParams.get("m") || "";
	if (!MODULES.has(module)) return reply(res, 404, { message: "Unknown module." });

	const cfg = readConfig(env);
	if (!cfg.ready) return reply(res, 503, { message: "The CMS is not configured on the server." });

	const up = await callCms(`${cfg.base}/${module}`, cfg);
	const ok = up.status >= 200 && up.status < 300;
	if (!ok) console.error(`[cms-proxy] GET ${module} -> ${up.status}`);
	reply(res, up.status, up.json, ok ? CDN_CACHE : NO_STORE);
}

// POST /api/ask  { question }
export async function handleAsk(req, res, env) {
	if (req.method !== "POST") {
		return reply(res, 405, { message: "Method not allowed." }, NO_STORE, { Allow: "POST" });
	}
	if (!isSameOrigin(req)) return reply(res, 403, { message: "Forbidden." });

	let body;
	try {
		body = await readJsonBody(req);
	} catch (err) {
		return reply(res, err.status || 400, { message: err.message });
	}

	const question = typeof body.question === "string" ? body.question.trim() : "";
	if (!question) return reply(res, 400, { message: "Please type a question." });
	if (question.length > ASK_MAX_LENGTH) {
		return reply(res, 400, { message: `Questions can be up to ${ASK_MAX_LENGTH} characters.` });
	}

	const cfg = readConfig(env);
	if (!cfg.ready) return reply(res, 503, { message: "The CMS is not configured on the server." });

	const wait = takeAskSlot(clientIp(req));
	if (wait) {
		return reply(
			res,
			429,
			{ message: "Too many questions. Please wait a moment.", retryAfterSeconds: wait },
			NO_STORE,
			{ "Retry-After": String(wait) },
		);
	}

	const up = await callCms(cfg.askUrl, cfg, { method: "POST", body: { question } });
	if (up.status >= 400) console.error(`[cms-proxy] POST ask -> ${up.status}`);
	reply(res, up.status, up.json, NO_STORE, up.retryAfter ? { "Retry-After": up.retryAfter } : {});
}

// Connect-style middleware for the Vite dev and preview servers.
export function cmsDevMiddleware(env) {
	return (req, res, next) => {
		const path = (req.url || "").split("?")[0];
		if (path === "/api/cms") return void handleCms(req, res, env).catch(next);
		if (path === "/api/ask") return void handleAsk(req, res, env).catch(next);
		next();
	};
}

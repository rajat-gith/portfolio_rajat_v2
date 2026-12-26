// Vercel serverless function: POST /api/ask  { question }
// Sends a visitor's question to the CMS AI copilot with the server's key and
// secret, after a same-site check, a length check and a rate limit.
// All logic lives in api/_lib/cms-proxy.js.
import { handleAsk } from "./_lib/cms-proxy.js";

export default function handler(req, res) {
	return handleAsk(req, res, process.env);
}

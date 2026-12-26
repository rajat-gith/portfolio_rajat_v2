// Vercel serverless function: GET /api/cms?m=<module>
// Reads one public CMS module with the server's key and secret.
// All logic lives in api/_lib/cms-proxy.js.
import { handleCms } from "./_lib/cms-proxy.js";

export default function handler(req, res) {
	return handleCms(req, res, process.env);
}

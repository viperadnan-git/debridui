import { auth } from "@/lib/auth";
import { USER_AGENT } from "@/lib/constants";
import { getProxyTarget } from "./target";

const MAX_BYTES = 10 * 1024 * 1024;

function copyHeaders(from: Headers, names: string[], to: Record<string, string>) {
    const headers = new Headers(to);
    for (const name of names) {
        const value = from.get(name);
        if (value !== null) headers.set(name, value);
    }
    return headers;
}

// The debrid clients read the message from `error` or `detail`
const fail = (message: string, status: number) =>
    Response.json({ success: false, error: message, detail: message }, { status });

/** Calls debrids that refuse calls from a browser. For small requests only, never video. */
async function handler(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return fail("You’re signed out. Reload the page and sign in.", 403);

    const target = getProxyTarget(new URL(request.url).searchParams.get("url"));
    if (!target) return fail("This address can’t be called through the proxy", 400);

    try {
        const response = await fetch(target, {
            method: request.method,
            // Only what the debrid needs, so it never gets this site's session cookie
            headers: copyHeaders(request.headers, ["authorization", "content-type"], { "User-Agent": USER_AGENT }),
            body: request.body,
            duplex: "half",
            // A redirect could lead to an address that is not allowed
            redirect: "error",
            signal: request.signal,
        } as RequestInit);

        if (Number(response.headers.get("content-length")) > MAX_BYTES) {
            await response.body?.cancel();
            return fail("This is too large for the proxy", 413);
        }
        return new Response(response.body, {
            status: response.status,
            // Never as a page or script: what a debrid sends must not run on this site
            headers: copyHeaders(response.headers, ["retry-after", "x-total-count"], {
                "Content-Type": "text/plain; charset=utf-8",
                "X-Content-Type-Options": "nosniff",
            }),
        });
    } catch (error) {
        console.error(`Proxy request to ${target.hostname} failed:`, error);
        return fail(`Couldn’t reach ${target.hostname}. Try again.`, 502);
    }
}

export { handler as DELETE, handler as GET, handler as POST, handler as PUT };

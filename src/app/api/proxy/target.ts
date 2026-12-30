/** The address to call, or null unless it is a debrid the browser cannot call itself. Anything more would open the server's network. */
export function getProxyTarget(value: string | null): URL | null {
    const url = value && URL.canParse(value) ? new URL(value) : null;
    if (url?.protocol !== "https:") return null;
    const { hostname } = url;
    // AllDebrid serves files, so also text previews, from subdomains of debrid.it, and Debrid-Link from debrid.link
    const isAllowed =
        hostname === "api.real-debrid.com" ||
        hostname === "api.torbox.app" ||
        hostname.endsWith(".debrid.it") ||
        hostname.endsWith(".debrid.link");
    return isAllowed ? url : null;
}

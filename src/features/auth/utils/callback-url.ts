/**
 * Same-site path from `?callbackUrl=`, or null.
 * Rejects absolute and protocol-relative URLs (`//`, `/\`) so it can't be used as an open redirect.
 */
export function getCallbackUrl(searchParams: { get(name: string): string | null }): string | null {
    const url = searchParams.get("callbackUrl");
    // Browsers drop tabs and newlines from addresses, so "/<tab>/evil.com" would open evil.com
    return url && /^\/(?![/\\])[^\t\n\r]*$/.test(url) ? url : null;
}

/** `path`, set to return to `callbackUrl` when there is one */
export function withCallbackUrl(path: string, callbackUrl: string | null): string {
    return callbackUrl ? `${path}?callbackUrl=${encodeURIComponent(callbackUrl)}` : path;
}

/** The login page, set to return to this address */
export function getLoginUrl(pathname: string, searchParams: { toString(): string }): string {
    const query = searchParams.toString();
    return withCallbackUrl("/login", query ? `${pathname}?${query}` : pathname);
}

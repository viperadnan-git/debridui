import { setTimeout } from "node:timers/promises";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailOTP, genericOAuth } from "better-auth/plugins";
import { after } from "next/server";
import type { Transporter } from "nodemailer";
import { v7 as uuidv7 } from "uuid";
import { EMAIL_OTP_EXPIRY_MINUTES, existingAccountEmail, otpEmail } from "@/lib/auth-email";
import { TRAKT_PROVIDER, USER_AGENT } from "@/lib/constants";
import { db } from "@/lib/db/drizzle";
import { mailer } from "@/lib/mailer";

// Destructured so the build doesn't inline them: in Docker it only knows placeholders, and would settle these checks on those
const {
    NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    NEXT_PUBLIC_DISABLE_EMAIL_SIGNUP,
    NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_TRAKT_CLIENT_ID,
    NEXT_PUBLIC_TRAKT_SIGN_IN,
} = process.env;
const isEmailSignupDisabled = NEXT_PUBLIC_DISABLE_EMAIL_SIGNUP === "true";
const isTraktSignInEnabled = NEXT_PUBLIC_TRAKT_SIGN_IN === "true";
const appURL = (NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");

// Everything that sends mail; built only when SMTP is configured (opt-in)
function emailFeatures(transport: Transporter) {
    return {
        plugin: emailOTP({
            overrideDefaultEmailVerification: true,
            expiresIn: EMAIL_OTP_EXPIRY_MINUTES * 60,
            // Resend the still-valid code instead of a new one, so delayed emails don't conflict
            resendStrategy: "reuse",
            // Encrypted (not hashed) so "reuse" can recover the code
            storeOTP: "encrypted",
            async sendVerificationOTP({ email, otp, type }) {
                await transport.sendMail({
                    to: email,
                    ...otpEmail(otp, appURL, type === "forget-password" ? "reset" : "verify"),
                });
            },
        }),
        // Sign-up with a taken address returns a generic response (no enumeration); tell the owner instead
        async onExistingUserSignUp({ user }: { user: { email: string } }) {
            await transport.sendMail({ to: user.email, ...existingAccountEmail(appURL) });
        },
    };
}

const trakt = genericOAuth({
    config: [
        {
            providerId: TRAKT_PROVIDER,
            clientId: NEXT_PUBLIC_TRAKT_CLIENT_ID,
            authorizationUrl: "https://auth.trakt.tv/oauth/authorize",
            tokenUrl: "https://auth.trakt.tv/oauth/token",
            authorizationHeaders: { "User-Agent": USER_AGENT },
            refreshTokenParams: { redirect_uri: `${appURL}/api/auth/callback/${TRAKT_PROVIDER}` },
            // The email is only for signing in; without one Better Auth refuses to
            scopes: ["public", "offline_access", ...(isTraktSignInEnabled ? ["openid", "email"] : [])],
            // Closed to new people by email means closed to them here too
            disableSignUp: isEmailSignupDisabled,
            async getUserInfo({ accessToken }) {
                const headers = {
                    "Content-Type": "application/json",
                    "User-Agent": USER_AGENT,
                    "trakt-api-version": "2",
                    "trakt-api-key": NEXT_PUBLIC_TRAKT_CLIENT_ID ?? "",
                    Authorization: `Bearer ${accessToken}`,
                };
                const get = (url: string) =>
                    fetch(url, { headers })
                        .then((response) => (response.ok ? response.json() : null))
                        .catch(() => null);
                const [settings, identity] = await Promise.all([
                    get("https://api.trakt.tv/users/settings"),
                    isTraktSignInEnabled && get("https://auth.trakt.tv/api/auth/oauth2/userinfo"),
                ]);
                if (!settings) return null;
                const { user } = settings;
                const { email, email_verified } = identity || {};
                return {
                    id: user.ids.uuid,
                    name: user.username,
                    // Better Auth would take a trusted provider's unverified email as proof of who someone is.
                    // Without one they can still link, but not sign in
                    ...(email && email_verified === true ? { email, emailVerified: true } : { emailVerified: false }),
                };
            },
        },
    ],
});

async function revokeAccount(accountId: string, userId: string): Promise<boolean> {
    try {
        const { accessToken } = await auth.api.getAccessToken({ body: { accountId, userId } });
        const response = await fetch("https://auth.trakt.tv/oauth/revoke", {
            method: "POST",
            headers: { "Content-Type": "application/json", "User-Agent": USER_AGENT },
            body: JSON.stringify({ token: accessToken, client_id: NEXT_PUBLIC_TRAKT_CLIENT_ID }),
        });
        return response.ok;
    } catch (error) {
        console.error("Failed to revoke the Trakt token:", error);
        return false;
    }
}

/** Takes the app off the user's list of connected ones at Trakt. False when Trakt still has it there */
export async function revokeTrakt(userId: string): Promise<boolean> {
    const { internalAdapter } = await auth.$context;
    const accounts = (await internalAdapter.findAccounts(userId)).filter(
        ({ providerId }) => providerId === TRAKT_PROVIDER
    );
    const revoked = await Promise.all(
        // The limit also covers renewing an expired token, which has none of its own
        accounts.map(({ id }) => Promise.race([revokeAccount(id, userId), setTimeout(5000, false)]))
    );
    return revoked.every(Boolean);
}

const email = mailer ? emailFeatures(mailer) : null;
export const isEmailEnabled = !!email;

export const auth = betterAuth({
    baseURL: appURL,
    trustedOrigins: [appURL],
    database: drizzleAdapter(db, {
        provider: "pg",
    }),
    account: {
        encryptOAuthTokens: true,
        accountLinking: {
            // For linking a Trakt account whose email is missing, unverified or another one
            trustedProviders: [TRAKT_PROVIDER],
            allowDifferentEmails: true,
        },
    },
    user: {
        deleteUser: {
            enabled: true,
            async beforeDelete({ id }) {
                // An error here would stop the deletion
                await revokeTrakt(id).catch(console.error);
            },
        },
    },
    emailAndPassword: {
        enabled: true,
        disableSignUp: isEmailSignupDisabled,
        // A reset may follow a compromise, so sign out other devices
        revokeSessionsOnPasswordReset: true,
        requireEmailVerification: isEmailEnabled,
        onExistingUserSignUp: email?.onExistingUserSignUp,
    },
    emailVerification: {
        sendOnSignIn: true,
        autoSignInAfterVerification: true,
    },
    socialProviders:
        NEXT_PUBLIC_GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
            ? {
                  google: {
                      clientId: NEXT_PUBLIC_GOOGLE_CLIENT_ID,
                      clientSecret: GOOGLE_CLIENT_SECRET,
                  },
              }
            : undefined,
    session: {
        expiresIn: 60 * 60 * 24 * 365, // 1 year in seconds
        updateAge: 60 * 60 * 24 * 7, // Update session every 7 days
        freshAge: 0, // default 1 day would 403 /list-sessions for any older session
        cookieCache: {
            enabled: true,
            maxAge: 1 * 60 * 60, // 1 hour cache
            strategy: "jwt",
        },
    },
    advanced: {
        database: {
            generateId: () => uuidv7(),
            // The default of 100 also caps "Sign out others", leaving the rest signed in
            defaultFindManyLimit: 1000,
        },
        cookiePrefix: "debridui",
        // Send emails after the response so its timing doesn't reveal whether an account exists
        backgroundTasks: { handler: after },
    },
    plugins: [trakt, ...(email ? [email.plugin] : []), nextCookies()],
});

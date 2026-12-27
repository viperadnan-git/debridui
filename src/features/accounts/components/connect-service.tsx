"use client";

import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { useAddUserAccount } from "@/features/accounts/hooks/use-user-accounts";
import { ACCOUNT_KEY_SOURCES } from "@/lib/constants";
import AllDebridClient from "@/lib/debrid/alldebrid";
import { DebridAuthError } from "@/lib/debrid/types";
import { AccountType } from "@/lib/schemas";
import { formatAccountType } from "@/lib/utils";
import { handleError } from "@/lib/utils/error-handling";
import { ServicePoster } from "./service-poster";

/** The button that was pressed is gone, so keyboards and screen readers continue from here */
const focusOnMount = (element: HTMLElement | null) => element?.focus({ preventScroll: true });

interface ConnectServiceProps {
    type: AccountType;
    onAdded?: () => void;
    onBack: () => void;
}

export function ConnectService({ type, onAdded, onBack }: ConnectServiceProps) {
    const addAccount = useAddUserAccount();
    const [apiKey, setApiKey] = useState("");
    const [isApproving, setIsApproving] = useState(false);
    const name = formatAccountType(type);
    const source = ACCOUNT_KEY_SOURCES[type];
    // AllDebrid is the only service that hands over a key without the person copying one
    const hasPin = type === AccountType.ALLDEBRID;
    // One way in at a time, so the page stays short
    const [isUsingPin, setIsUsingPin] = useState(hasPin);
    const isBusy = addAccount.isPending || isApproving;

    // During onboarding, AuthProvider redirects to /dashboard once an account exists
    const connect = (key: string) => addAccount.mutate({ type, apiKey: key.trim() }, { onSuccess: onAdded });

    return (
        <section
            ref={focusOnMount}
            tabIndex={-1}
            aria-label={`Connect ${name}`}
            className="flex max-w-lg flex-col gap-6 outline-none">
            {isUsingPin ? (
                <>
                    <PinApproval
                        isSaving={addAccount.isPending}
                        onApprovingChange={setIsApproving}
                        onApproved={connect}
                    />
                    {addAccount.error && (
                        <FieldError className="wrap-anywhere">
                            Couldn’t connect to {name}. Try again, or use an API key. ({addAccount.error.message})
                        </FieldError>
                    )}
                </>
            ) : (
                <>
                    <ServicePoster type={type} title="Get your key">
                        <p className="mt-3 mb-6 max-w-[55%] text-pretty sm:text-lg sm:leading-snug">{source.hint}</p>
                        <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={buttonVariants({ size: "lg", className: "mt-auto" })}>
                            Open {name}
                            <ArrowUpRightIcon weight="bold" />
                        </a>
                    </ServicePoster>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            connect(apiKey);
                        }}
                        className="flex flex-col gap-4">
                        <Field data-invalid={addAccount.isError}>
                            <FieldLabel htmlFor="api-key" className="font-heading text-xl font-semibold">
                                Paste it here
                            </FieldLabel>
                            {/* As tall as the button under it */}
                            <div className="**:data-[slot=input-group]:h-12">
                                <PasswordInput
                                    id="api-key"
                                    value={apiKey}
                                    onChange={(e) => {
                                        setApiKey(e.target.value);
                                        if (addAccount.isError) addAccount.reset();
                                    }}
                                    placeholder="API key"
                                    autoComplete="off"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    required
                                    // Something other than spaces
                                    pattern=".*\S.*"
                                    disabled={isBusy}
                                    aria-invalid={addAccount.isError}
                                    aria-describedby={addAccount.isError ? "api-key-error" : undefined}
                                />
                            </div>
                            {addAccount.error && (
                                <FieldError id="api-key-error" className="wrap-anywhere">
                                    {addAccount.error instanceof DebridAuthError
                                        ? `${name} didn’t accept this key. Copy the whole key again and paste it here.`
                                        : `Couldn’t connect to ${name}. Check the key and your connection, then try again. (${addAccount.error.message})`}
                                </FieldError>
                            )}
                        </Field>
                        <Button type="submit" size="xl" disabled={isBusy}>
                            {addAccount.isPending && <Spinner />}
                            {addAccount.isPending ? "Connecting…" : "Connect"}
                        </Button>
                    </form>
                </>
            )}

            <div className="flex flex-col gap-2 text-center text-muted-foreground">
                <p className="text-sm text-balance">
                    Your key is saved to your DebridUI account. Remove it any time in settings.
                </p>
                {!isApproving && (
                    <div className="flex flex-wrap justify-center">
                        {hasPin && (
                            <Button
                                variant="ghost"
                                size="lg"
                                disabled={isBusy}
                                onClick={() => {
                                    addAccount.reset();
                                    setIsUsingPin(!isUsingPin);
                                }}>
                                {isUsingPin ? "Use an API key" : "Use a PIN"}
                            </Button>
                        )}
                        <Button variant="ghost" size="lg" disabled={isBusy} onClick={onBack}>
                            Choose another service
                        </Button>
                    </div>
                )}
            </div>
        </section>
    );
}

interface PinApprovalProps {
    /** The approved key is being checked and saved */
    isSaving: boolean;
    onApprovingChange: (isApproving: boolean) => void;
    onApproved: (apiKey: string) => void;
}

/** AllDebrid shows a PIN to approve on its site, then sends the key itself */
function PinApproval({ isSaving, onApprovingChange, onApproved }: PinApprovalProps) {
    const [request, setRequest] = useState<{ pin: string; url: string } | "starting" | null>(null);
    const controller = useRef<AbortController>(null);

    useEffect(() => () => controller.current?.abort(), []);

    const stop = () => {
        controller.current?.abort();
        setRequest(null);
        onApprovingChange(false);
    };

    async function start() {
        controller.current = new AbortController();
        const { signal } = controller.current;
        setRequest("starting");
        onApprovingChange(true);
        try {
            const { pin, check, redirect_url } = await AllDebridClient.getAuthPin();
            if (signal.aborted) return;
            setRequest({ pin, url: redirect_url });
            // Phones may block this, as it follows a request; the link below does the same
            window.open(redirect_url, "_blank", "noreferrer");

            const { apiKey } = await AllDebridClient.validateAuthPin(pin, check, { signal });
            if (signal.aborted) return;
            stop();
            if (apiKey) onApproved(apiKey);
        } catch (error) {
            if (signal.aborted) return;
            stop();
            handleError(error);
        }
    }

    if (!request || request === "starting") {
        return (
            <ServicePoster type={AccountType.ALLDEBRID} title="Approve with a PIN">
                <p className="mt-3 mb-6 max-w-[55%] text-pretty sm:text-lg sm:leading-snug">
                    Say yes on AllDebrid’s site. There is no key to copy.
                </p>
                <Button size="lg" className="mt-auto" disabled={isSaving || !!request} onClick={start}>
                    {(isSaving || request) && <Spinner />}
                    {isSaving ? "Connecting…" : "Get a PIN"}
                </Button>
            </ServicePoster>
        );
    }

    return (
        <>
            <ServicePoster
                type={AccountType.ALLDEBRID}
                title={<span className="text-6xl tracking-wider tabular-nums sm:text-7xl">{request.pin}</span>}>
                <p className="mt-3 max-w-[55%] text-pretty sm:text-lg sm:leading-snug">
                    Approve this PIN on AllDebrid.
                </p>
                <p role="status" className="mt-2 mb-6 flex items-center gap-2 font-medium">
                    <Spinner />
                    Waiting…
                </p>
                <a
                    href={request.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ size: "lg", className: "mt-auto" })}>
                    Open AllDebrid
                    <ArrowUpRightIcon weight="bold" />
                </a>
            </ServicePoster>
            <Button variant="secondary" size="xl" onClick={stop}>
                Cancel
            </Button>
        </>
    );
}

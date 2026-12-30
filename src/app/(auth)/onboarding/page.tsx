"use client";

import { ClockCounterClockwiseIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AddAccountForm } from "@/features/accounts/components/add-account-form";
import { useServiceParam } from "@/features/accounts/hooks/use-service-param";
import { useBackup } from "@/features/settings/hooks/use-backup";
import { formatAccountType } from "@/lib/utils";
import { UserMenu } from "./_components/user-menu";

export default function OnboardingPage() {
    // Whole page is the drop target; AuthProvider redirects once restored accounts exist
    const { dropzone, dialog } = useBackup();
    const [service] = useServiceParam();

    return (
        <div
            {...dropzone.getRootProps()}
            className="flex min-h-svh flex-col bg-background px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)] md:px-8">
            <title>Connect your debrid | DebridUI</title>
            <input {...dropzone.getInputProps()} />

            <header className="flex h-11 items-center justify-between">
                <Link href="/" className="focus-ring rounded-sm">
                    <Image
                        src="/logo.svg"
                        alt="DebridUI"
                        width={100}
                        height={22}
                        className="h-5 w-auto dark:invert"
                        loading="eager"
                    />
                </Link>
                <UserMenu />
            </header>

            {/* A set distance from the top, so the title stays in place between the steps */}
            <main className="mx-auto w-full max-w-3xl pt-8 md:pt-[7svh]">
                <div className="mb-8 space-y-2 md:mb-10 md:text-center">
                    <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        Connect {service ? formatAccountType(service) : "your debrid"}
                    </h1>
                    {!service && (
                        <p className="text-pretty text-muted-foreground">
                            Choose the service you have an account with. You can add more later.
                        </p>
                    )}
                </div>

                <div className="*:mx-auto">
                    <AddAccountForm />
                </div>

                {!service && (
                    <div className="mt-8 flex flex-col items-center gap-1 text-center md:mt-10">
                        <Button variant="ghost" size="lg" onClick={dropzone.open}>
                            <ClockCounterClockwiseIcon weight="bold" />
                            Restore a backup
                        </Button>
                        <p className="text-sm text-muted-foreground pointer-coarse:hidden">
                            Or drop the file anywhere on this page
                        </p>
                    </div>
                )}
            </main>

            {dropzone.isDragActive && (
                <div className="pointer-events-none fixed inset-3 z-40 flex items-center justify-center rounded-4xl border-2 border-dashed border-brand bg-background/90 font-heading text-2xl font-semibold">
                    Drop to restore this backup
                </div>
            )}

            {dialog}
        </div>
    );
}

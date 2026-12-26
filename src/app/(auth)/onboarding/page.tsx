"use client";

import Image from "next/image";
import Link from "next/link";
import { UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";
import { AddAccountForm } from "@/features/accounts/components/add-account-form";
import { useBackup } from "@/features/settings/hooks/use-backup";

export default function OnboardingPage() {
    // Whole page is the drop target; AuthProvider redirects once restored accounts exist
    const { dropzone, dialog } = useBackup();

    return (
        <div
            {...dropzone.getRootProps()}
            className="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10 pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)]">
            <input {...dropzone.getInputProps()} />
            <UserMenu />

            <main className="w-full max-w-md">
                <div className="flex flex-col items-center gap-2 mb-6">
                    <Link href="/" className="flex flex-col items-center gap-2 font-medium">
                        <div className="flex size-12 items-center justify-center">
                            <Image src="/icon.svg" alt="" width={48} height={48} className="invert dark:invert-0" />
                        </div>
                        <span className="sr-only">DebridUI</span>
                    </Link>
                    <h1 className="text-xl font-bold">Setup Your Account</h1>
                    <p className="text-sm text-muted-foreground text-center">Pick your debrid service to get started</p>
                </div>
                <AddAccountForm />

                <p className="mt-8 text-center text-xs text-muted-foreground">
                    {dropzone.isDragActive ? (
                        <span className="text-foreground">Drop to restore this backup</span>
                    ) : (
                        <>
                            Have a backup?{" "}
                            <Button
                                variant="link"
                                onClick={dropzone.open}
                                className="h-auto p-0 text-xs text-muted-foreground underline hover:text-foreground">
                                Restore it
                            </Button>
                        </>
                    )}
                </p>
            </main>

            {dialog}
        </div>
    );
}

"use client";

import { useRouter } from "next/navigation";
import { AddAccountForm } from "@/features/accounts/components/add-account-form";
import { useServiceParam } from "@/features/accounts/hooks/use-service-param";
import { formatAccountType } from "@/lib/utils";
import { SettingsPage } from "../../_components/settings-list";

export default function AddAccountPage() {
    const router = useRouter();
    const [service] = useServiceParam();
    const form = <AddAccountForm onAdded={() => router.replace("/settings/debrid")} />;

    return (
        <SettingsPage
            wide
            title={service ? `Connect ${formatAccountType(service)}` : "Add debrid"}
            info="Choose a debrid service, then connect it with its API key.">
            {service ? (
                form
            ) : (
                <div className="pt-6 text-center lg:pt-14">
                    <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        Bring another debrid
                    </h2>
                    <p className="mt-2 mb-8 text-balance text-muted-foreground md:mb-10">
                        Keep as many as you like, and switch between them whenever you want.
                    </p>
                    <div className="mx-auto max-w-3xl">{form}</div>
                </div>
            )}
        </SettingsPage>
    );
}

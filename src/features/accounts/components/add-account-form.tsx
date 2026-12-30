"use client";

import { useServiceParam } from "@/features/accounts/hooks/use-service-param";
import { ConnectService } from "./connect-service";
import { ServicePicker } from "./service-picker";

export function AddAccountForm({ onAdded }: { onAdded?: () => void }) {
    const [service, setService] = useServiceParam();

    if (!service) return <ServicePicker onPick={(type) => setService(type, { history: "push" })} />;

    return <ConnectService key={service} type={service} onAdded={onAdded} onBack={() => setService(null)} />;
}

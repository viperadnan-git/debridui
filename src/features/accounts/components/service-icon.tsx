import { User } from "lucide-react";
import Image from "next/image";
import { ACCOUNT_TYPE_ICONS } from "@/lib/constants";
import type { AccountType } from "@/lib/schemas";

interface ServiceIconProps {
    type: AccountType;
    className?: string;
    /** Only when the service is not named next to the icon */
    alt?: string;
}

export function ServiceIcon({ type, className = "h-5 w-5", alt = "" }: ServiceIconProps) {
    const iconUrl = ACCOUNT_TYPE_ICONS[type];

    if (!iconUrl) {
        return <User className={className} />;
    }

    return <Image src={iconUrl} alt={alt} width={20} height={20} className={className} unoptimized />;
}

import { UserIcon } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { AccountType } from "@/lib/schemas";

/** Drawn on Phosphor's 256px grid in its solid style, in each service's colours; `viewBox` crops the margin */
const ICONS: Record<AccountType, { viewBox: string; art: ReactNode }> = {
    [AccountType.REALDEBRID]: {
        viewBox: "24 24 208 208",
        art: (
            <g fill="none" strokeWidth="30" strokeLinecap="round">
                <path stroke="#8CC152" d="M200,76A89,89,0,0,0,48,167" />
                <path stroke="#4AA8E0" d="M216,116A89,89,0,0,1,76,200" />
            </g>
        ),
    },
    [AccountType.TORBOX]: {
        viewBox: "20 16 216 216",
        art: (
            <>
                <path
                    fill="#56B257"
                    d="M120.3,18a15.9,15.9,0,0,1,15.4,0l82,44.9a8,8,0,0,1,0,14l-85.9,47a8,8,0,0,1-7.6,0l-85.9-47a8,8,0,0,1,0-14Z"
                />
                <path
                    fill="#1C8288"
                    d="M24,96.3a8,8,0,0,1,11.8-7l80,43.7a8,8,0,0,1,4.2,7v86.2a8,8,0,0,1-11.8,7l-75.9-41.5a16,16,0,0,1-8.3-14Z"
                />
                <path
                    fill="#34BA90"
                    fillRule="evenodd"
                    d="M232,96.3a8,8,0,0,0-11.8-7l-80,43.7a8,8,0,0,0-4.2,7v86.2a8,8,0,0,0,11.8,7l75.9-41.5a16,16,0,0,0,8.3-14ZM190,124L160,174L178,166L172,204L206,150L186,158Z"
                />
            </>
        ),
    },
    [AccountType.ALLDEBRID]: {
        viewBox: "16 16 224 224",
        art: (
            <path
                fill="#F5BC1C"
                fillRule="evenodd"
                d="M70,32a16,16,0,0,0-12.3,5.8l-38,45.6a16,16,0,0,0,.4,21L116,218.6a16,16,0,0,0,24,0L235.9,104.4a16,16,0,0,0,.4-21l-38-45.6A16,16,0,0,0,186,32ZM126,64L158,64a8,8,0,0,1,8,8L166,148a8,8,0,0,1-8,8L150,156a8,8,0,0,1-8-8L142,138L118,138L110,151a10,10,0,0,1-8.5,5L92,156a7,7,0,0,1-6-10.6L119,68a8,8,0,0,1,7-4ZM142,92L127,118L142,118Z"
            />
        ),
    },
    [AccountType.PREMIUMIZE]: {
        viewBox: "15 15 234 234",
        art: (
            <>
                <circle cx="108" cy="76" r="52" fill="#E5382E" />
                <path
                    fill="#E5382E"
                    d="M108,144c27,0,50,8,68,25L154,193L140.5,181.2a25,25,0,0,0-33,37.6L113.5,224L32,224a16,16,0,0,1-15-22C31,166,66,144,108,144Z"
                />
                <path
                    fill="none"
                    stroke="#F7C000"
                    strokeWidth="26"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M124,200L156,228L236,140"
                />
            </>
        ),
    },
    [AccountType.DEBRIDLINK]: {
        viewBox: "24 24 208 208",
        art: (
            <path
                fill="none"
                stroke="#1C9CC9"
                strokeWidth="30"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M39,75L87,75a32,32,0,0,1,32,32V149a32,32,0,0,1-32,32H39V123M159,75V165a16,16,0,0,0,16,16H217"
            />
        ),
    },
};

interface ServiceIconProps {
    type: AccountType;
    className?: string;
    /** Only when the service is not named next to the icon */
    alt?: string;
}

export function ServiceIcon({ type, className = "size-5", alt }: ServiceIconProps) {
    const icon = ICONS[type];

    if (!icon) {
        return <UserIcon weight="fill" className={className} />;
    }

    return (
        <svg
            viewBox={icon.viewBox}
            className={className}
            role={alt ? "img" : undefined}
            aria-label={alt}
            aria-hidden={!alt}>
            {icon.art}
        </svg>
    );
}

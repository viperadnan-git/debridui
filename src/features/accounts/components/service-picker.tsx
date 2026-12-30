import Image from "next/image";
import type { CSSProperties } from "react";
import { PosterCard } from "@/components/poster-card";
import { SERVICE_COLORS } from "@/features/accounts/utils/service-colors";
import { ACCOUNT_TYPE_LOGOS } from "@/lib/constants";
import { AccountType } from "@/lib/schemas";
import { formatAccountType } from "@/lib/utils";

const SERVICES = Object.values(AccountType);

/** A card's place in a fan: 4 degrees apart on a circle, so lower towards the ends */
const fan = (index: number, count: number) => {
    const place = index - (count - 1) / 2;
    return `translateY(${place ** 2 * 5.5}px) rotate(${place * 4}deg)`;
};

/** Two fanned lines on phones, three cards then two; one fan of five where there is room */
export function ServicePicker({ onPick }: { onPick: (type: AccountType) => void }) {
    return (
        <div className="@container">
            <ul
                aria-label="Debrid services"
                className="flex flex-wrap justify-center gap-x-2.5 gap-y-5 px-1 pt-2 pb-3 @xl:flex-nowrap @xl:gap-3 @xl:px-4 @xl:pb-8">
                {SERVICES.map((type, index) => (
                    <li
                        key={type}
                        style={
                            {
                                "--fan": index < 3 ? fan(index, 3) : fan(index - 3, SERVICES.length - 3),
                                "--wide-fan": fan(index, SERVICES.length),
                            } as CSSProperties
                        }
                        className="w-[calc((100%-1.25rem)/3)] transform-(--fan) @xl:w-auto @xl:flex-1 @xl:transform-(--wide-fan)">
                        <button
                            type="button"
                            onClick={() => onPick(type)}
                            className="focus-ring block w-full rounded-2xl transition-transform duration-200 ease-out hover:-translate-y-2 focus-visible:-translate-y-2 active:scale-[0.97]">
                            <PosterCard
                                square
                                title={formatAccountType(type)}
                                className={SERVICE_COLORS[type]}
                                art={
                                    <Image
                                        src={ACCOUNT_TYPE_LOGOS[type]}
                                        alt=""
                                        width={256}
                                        height={256}
                                        className="size-full rounded-[10cqw] object-contain"
                                        loading="eager"
                                        unoptimized
                                    />
                                }
                            />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

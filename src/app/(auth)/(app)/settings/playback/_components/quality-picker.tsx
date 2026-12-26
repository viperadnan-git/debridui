"use client";

import { Item, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getResolutionIndex, RESOLUTIONS, SOURCE_QUALITIES } from "@/lib/addons/parser";
import { Resolution } from "@/lib/addons/types";
import { cn } from "@/lib/utils";
import {
    getActiveProfile,
    QUALITY_PROFILES,
    type QualityProfileId,
    type QualityRange,
    type StreamingSettings,
} from "@/stores/settings";
import { ROW_DIVIDER, SettingsRow } from "../../_components/settings-list";

const LADDER = RESOLUTIONS.toReversed();

const RESOLUTION_OPTIONS = [
    { value: "any", label: "Any" },
    ...LADDER.map((value) => ({ value, label: value === Resolution.UHD_4K ? "4K" : value })),
];

const SOURCE_OPTIONS = [{ value: "any", label: "Any" }, ...SOURCE_QUALITIES.map((value) => ({ value, label: value }))];

const RANGES = [
    { label: "Resolution", min: "minResolution", max: "maxResolution", options: RESOLUTION_OPTIONS },
    { label: "Source", min: "minSourceQuality", max: "maxSourceQuality", options: SOURCE_OPTIONS },
] as const;

/** One bar per resolution, 360p up to 4K; the lit ones are allowed */
function ResolutionLadder({ range, selected }: { range: QualityRange; selected: boolean }) {
    const best = range.maxResolution === "any" ? 0 : getResolutionIndex(range.maxResolution);
    const worst = range.minResolution === "any" ? Infinity : getResolutionIndex(range.minResolution);

    return (
        <span className="flex h-6 items-end gap-0.75" aria-hidden>
            {LADDER.map((resolution, step) => {
                const index = getResolutionIndex(resolution);
                const allowed = index >= best && index <= worst;
                return (
                    <span
                        key={resolution}
                        style={{ height: `${25 + step * 15}%` }}
                        className={cn(
                            "w-1.5 rounded-[2px] transition-colors duration-200",
                            !allowed ? "bg-foreground/12" : selected ? "bg-brand" : "bg-foreground/45"
                        )}
                    />
                );
            })}
        </span>
    );
}

export function QualityPicker({
    streaming,
    onChange,
}: {
    streaming: StreamingSettings;
    onChange: (updates: Partial<StreamingSettings>) => void;
}) {
    const isCustom = streaming.profileId === "custom";

    const selectProfile = (profileId: QualityProfileId) => {
        // Custom starts from the profile being left
        onChange(
            profileId === "custom" ? { profileId, customRange: getActiveProfile(streaming).range } : { profileId }
        );
    };

    const options = [
        ...QUALITY_PROFILES,
        {
            id: "custom" as const,
            name: "Custom",
            description: "Set your own limits",
            range: streaming.customRange,
        },
    ];

    return (
        <>
            <RadioGroup
                aria-label="Quality"
                value={streaming.profileId}
                onValueChange={(value) => selectProfile(value as QualityProfileId)}
                className="gap-0">
                {options.map(({ id, name, description, range }) => (
                    <Item
                        key={id}
                        className={cn("min-h-15 cursor-pointer flex-nowrap hover:bg-foreground/5", ROW_DIVIDER)}
                        render={
                            <label htmlFor={`quality-${id}`}>
                                <RadioGroupItem id={`quality-${id}`} value={id} />
                                <ItemContent className="min-w-0">
                                    <ItemTitle>{name}</ItemTitle>
                                    <ItemDescription>{description}</ItemDescription>
                                </ItemContent>
                                <ResolutionLadder range={range} selected={streaming.profileId === id} />
                            </label>
                        }
                    />
                ))}
            </RadioGroup>

            {isCustom &&
                RANGES.map(({ label, min, max, options }) => (
                    <SettingsRow
                        key={label}
                        label={label}
                        className="animate-in fade-in-0 max-sm:flex-wrap max-sm:*:basis-full">
                        {[min, max].map((side) => (
                            <Select
                                key={side}
                                items={options}
                                value={streaming.customRange[side] as string}
                                onValueChange={(value) =>
                                    onChange({
                                        customRange: { ...streaming.customRange, [side]: value } as QualityRange,
                                    })
                                }>
                                <SelectTrigger
                                    aria-label={`${side === min ? "Lowest" : "Highest"} ${label.toLowerCase()}`}
                                    className="min-w-0 flex-1 sm:w-44">
                                    <span className="text-muted-foreground">{side === min ? "From" : "To"}</span>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {options.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        ))}
                    </SettingsRow>
                ))}
        </>
    );
}

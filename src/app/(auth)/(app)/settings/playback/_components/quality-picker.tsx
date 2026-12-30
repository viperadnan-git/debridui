"use client";

import { Item, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getResolutionLabel } from "@/features/media/utils/source-groups";
import { getResolutionSteps } from "@/features/media/utils/source-selector";
import { RESOLUTIONS, SOURCE_QUALITIES } from "@/lib/addons/parser";
import { getAutoPreset, getQualityLimits, QUALITY_PRESETS } from "@/lib/media/quality";
import type { QualityLimits, SettingsData } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import type { StreamingSettings } from "@/stores/settings";
import { SettingsRow } from "../../_components/settings-list";

type Quality = StreamingSettings["quality"];

const LADDER = RESOLUTIONS.toReversed();
const ANY = { value: null, label: "Any" };

const RANGES = [
    {
        key: "resolution",
        label: "Resolution",
        options: [ANY, ...LADDER.map((value) => ({ value, label: getResolutionLabel({ resolution: value }) }))],
    },
    { key: "release", label: "Release", options: [ANY, ...SOURCE_QUALITIES.map((value) => ({ value, label: value }))] },
] as const;

/** GB an hour, and what most files of that size are */
const SIZES = [
    [1, "Light 720p"],
    [1.5, "Good 720p"],
    [2, "Light 1080p"],
    [4, "Good 1080p"],
    [6, "Best 1080p"],
    [8, "Light 4K"],
    [12, "Good 4K"],
    [20, "Best 4K"],
    [30, "Untouched 4K Blu-ray"],
] as const;
const SIZE_OPTIONS = [
    { ...ANY, hint: "No limit" },
    ...SIZES.map(([value, hint]) => ({ value, label: `${value} GB an hour`, hint })),
];

const MOVIE_HOURS = 2;

const CUSTOM_ROW = "animate-in fade-in-0 max-sm:flex-wrap max-sm:*:basis-full";

/** One bar per resolution, 360p up to 4K; the lit ones are allowed */
function ResolutionLadder({ limits, selected }: { limits: QualityLimits; selected: boolean }) {
    return (
        <span className="flex h-6 items-end gap-0.75" aria-hidden>
            {LADDER.map((resolution, step) => {
                const allowed = !getResolutionSteps({ resolution }, limits);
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

function LimitSelect({
    label,
    prefix,
    options,
    value,
    onChange,
}: {
    label: string;
    prefix?: string;
    options: readonly { value: string | number | null; label: string; hint?: string }[];
    value: string | number | null;
    onChange: (value: string | number | null) => void;
}) {
    return (
        <Select<string | number | null> items={options} value={value} onValueChange={onChange}>
            <SelectTrigger aria-label={label} className="min-w-0 flex-1 sm:w-44">
                {prefix && <span className="text-muted-foreground">{prefix}</span>}
                <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" className="w-auto min-w-(--anchor-width)">
                <SelectGroup>
                    {options.map((option) => (
                        <SelectItem key={option.label} value={option.value}>
                            {option.label}
                            {option.hint && (
                                <span className="ml-auto pl-4 text-xs font-normal text-muted-foreground">
                                    {option.hint}
                                </span>
                            )}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
}

export function QualityPicker({
    settings,
    onChange,
}: {
    settings: Pick<SettingsData, "streaming" | "mediaPlayer">;
    onChange: (updates: Partial<StreamingSettings>) => void;
}) {
    const { quality, custom } = settings.streaming;
    const auto = QUALITY_PRESETS[getAutoPreset(settings.mediaPlayer)];

    const select = (next: Quality) =>
        // Custom starts from the quality being left
        onChange(next === "custom" ? { quality: next, custom: getQualityLimits(settings) } : { quality: next });
    const setLimits = (updates: Partial<QualityLimits>) => onChange({ custom: { ...custom, ...updates } });

    const options = [
        {
            id: "auto",
            name: "Auto",
            description: `${auto.name} for this player and device. ${auto.description}`,
            limits: auto.limits,
        },
        ...Object.entries(QUALITY_PRESETS).map(([id, preset]) => ({ id, ...preset })),
        { id: "custom", name: "Custom", description: "Set your own limits", limits: custom },
    ];

    return (
        <>
            <RadioGroup
                aria-label="Quality"
                value={quality}
                onValueChange={(value) => select(value as Quality)}
                className="gap-0">
                {options.map(({ id, name, description, limits }) => (
                    <Item
                        key={id}
                        variant="row"
                        className="min-h-15"
                        render={
                            <label htmlFor={`quality-${id}`}>
                                <RadioGroupItem id={`quality-${id}`} value={id} />
                                <ItemContent className="min-w-0">
                                    <ItemTitle>{name}</ItemTitle>
                                    <ItemDescription>{description}</ItemDescription>
                                </ItemContent>
                                <ResolutionLadder limits={limits} selected={quality === id} />
                            </label>
                        }
                    />
                ))}
            </RadioGroup>

            {quality === "custom" && (
                <>
                    {RANGES.map(({ key, label, options }) => (
                        <SettingsRow key={key} label={label} className={CUSTOM_ROW}>
                            {(["min", "max"] as const).map((side) => (
                                <LimitSelect
                                    key={side}
                                    label={`${side === "min" ? "Lowest" : "Highest"} ${label.toLowerCase()}`}
                                    prefix={side === "min" ? "From" : "To"}
                                    options={options}
                                    value={custom[key][side]}
                                    onChange={(value) => setLimits({ [key]: { ...custom[key], [side]: value } })}
                                />
                            ))}
                        </SettingsRow>
                    ))}
                    <SettingsRow
                        label="Size"
                        description={
                            custom.gbPerHour
                                ? `Around ${custom.gbPerHour * MOVIE_HOURS} GB for a 2-hour movie, or smaller`
                                : "Takes the largest file"
                        }
                        className={CUSTOM_ROW}>
                        <LimitSelect
                            label="Size"
                            options={SIZE_OPTIONS}
                            value={custom.gbPerHour}
                            onChange={(value) => setLimits({ gbPerHour: value as number | null })}
                        />
                    </SettingsRow>
                </>
            )}
        </>
    );
}

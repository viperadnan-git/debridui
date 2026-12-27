"use client";

import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { PlayerIcon } from "@/components/player-icon";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { haptic } from "@/lib/haptics";
import { detectPlatform, isSupportedPlayer, PLAYER_PLATFORM_SUPPORT } from "@/lib/media/player";
import type { MediaPlayer } from "@/lib/schemas";
import { askToConfirm } from "@/stores/confirm";
import { type StreamingSettings, useSettingsStore } from "@/stores/settings";
import { SettingsNote, SettingsPage, SettingsRow, SettingsSection } from "../_components/settings-list";
import { getPlayerSetupInstruction } from "./_components/player-setup-instructions";
import { QualityPicker } from "./_components/quality-picker";

export default function PlaybackPage() {
    const set = useSettingsStore((s) => s.set);
    const streaming = useSettingsStore((s) => s.settings.streaming);
    const mediaPlayer = useSettingsStore((s) => s.settings.mediaPlayer);
    const players = useSettingsStore((s) => s.getPresets)("mediaPlayer") ?? [];
    const platform = detectPlatform();
    const playerLabel = players.find((player) => player.value === mediaPlayer)?.label;
    const playerGroups = [
        { label: "Works on this device", supported: true },
        { label: "Other devices", supported: false },
    ].map((group) => ({
        ...group,
        players: players.filter(({ value }) => isSupportedPlayer(value, platform) === group.supported),
    }));
    const setupInstruction = getPlayerSetupInstruction(mediaPlayer, platform);

    const updateStreaming = (updates: Partial<StreamingSettings>) => set("streaming", { ...streaming, ...updates });

    const restoreDefaults = async () => {
        const confirmed = await askToConfirm({
            title: "Restore defaults?",
            description: "This resets your player, quality and Play options, including your custom quality.",
            confirmText: "Restore",
        });
        if (!confirmed) return;

        const { resetKey, setMultiple } = useSettingsStore.getState();
        resetKey("mediaPlayer");
        resetKey("streaming");
        toast.success("Defaults restored", {
            description: "Player, quality and Play options",
            action: { label: "Undo", onClick: () => setMultiple({ mediaPlayer, streaming }) },
        });
    };

    return (
        <SettingsPage
            title="Playback"
            info="Choose your player and what happens when you press Play."
            actions={
                <Button
                    variant="secondary"
                    size="icon-lg"
                    onClick={restoreDefaults}
                    aria-label="Restore defaults"
                    title="Restore defaults">
                    <ArrowCounterClockwiseIcon weight="bold" className="size-5" />
                </Button>
            }>
            <SettingsSection title="Player">
                <SettingsRow
                    className="max-sm:flex-col max-sm:items-stretch"
                    htmlFor="media-player"
                    label="Open videos in"
                    description="Other players must be installed on this device">
                    <Select
                        value={mediaPlayer}
                        onValueChange={(value) => {
                            haptic("tick");
                            set("mediaPlayer", value as MediaPlayer);
                        }}>
                        <SelectTrigger id="media-player" className="max-sm:w-full">
                            <SelectValue>
                                <PlayerIcon player={mediaPlayer} />
                                {playerLabel}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent
                            align="end"
                            alignItemWithTrigger={false}
                            className="w-auto min-w-(--anchor-width)">
                            {playerGroups.map(
                                (group) =>
                                    group.players.length > 0 && (
                                        <SelectGroup key={group.label}>
                                            <SelectLabel>{group.label}</SelectLabel>
                                            {group.players.map(({ value, label }) => (
                                                <SelectItem key={value} value={value}>
                                                    <PlayerIcon player={value} className="size-7" />
                                                    <span className="self-center">{label}</span>
                                                    {!group.supported && (
                                                        <span className="ml-auto self-center pl-4 text-xs font-normal text-muted-foreground">
                                                            {PLAYER_PLATFORM_SUPPORT[value].join(", ")}
                                                        </span>
                                                    )}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    )
                            )}
                        </SelectContent>
                    </Select>
                </SettingsRow>
                {!isSupportedPlayer(mediaPlayer, platform) && (
                    <SettingsNote>
                        <span className="font-medium text-foreground">{playerLabel} may not open on this device.</span>{" "}
                        It works on {PLAYER_PLATFORM_SUPPORT[mediaPlayer]?.join(", ")}.
                    </SettingsNote>
                )}
                {setupInstruction && <SettingsNote>{setupInstruction}</SettingsNote>}
            </SettingsSection>

            <SettingsSection
                title="Quality"
                description="Play picks the best file around this size, or the closest one. The bars run from 360p to 4K.">
                <QualityPicker
                    settings={{ streaming, mediaPlayer }}
                    onChange={(updates) => {
                        haptic("tick");
                        updateStreaming(updates);
                    }}
                />
            </SettingsSection>

            <SettingsSection title="When you press Play">
                <SettingsRow
                    htmlFor="auto-play"
                    label="Auto-play"
                    description="Start as soon as a cached source is found">
                    <Switch
                        id="auto-play"
                        checked={streaming.autoPlay}
                        onCheckedChange={(autoPlay) => updateStreaming({ autoPlay })}
                    />
                </SettingsRow>
                <SettingsRow
                    htmlFor="allow-uncached"
                    label="Allow uncached sources"
                    description="Play them without asking first. They can take a while to start">
                    <Switch
                        id="allow-uncached"
                        checked={streaming.allowUncached}
                        onCheckedChange={(allowUncached) => updateStreaming({ allowUncached })}
                    />
                </SettingsRow>
            </SettingsSection>
        </SettingsPage>
    );
}

"use client";

import { PlayerIcon } from "@/components/player-icon";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { detectPlatform, isSupportedPlayer, PLAYER_PLATFORM_SUPPORT } from "@/lib/media/player";
import type { MediaPlayer } from "@/lib/schemas";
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
    const setupInstruction = getPlayerSetupInstruction(mediaPlayer, platform);

    const updateStreaming = (updates: Partial<StreamingSettings>) => set("streaming", { ...streaming, ...updates });

    return (
        <SettingsPage title="Playback">
            <SettingsSection title="Player">
                <SettingsRow
                    htmlFor="media-player"
                    label="Open videos in"
                    description="Other players must be installed on this device">
                    <Select value={mediaPlayer} onValueChange={(value) => set("mediaPlayer", value as MediaPlayer)}>
                        <SelectTrigger id="media-player">
                            <SelectValue>
                                <PlayerIcon player={mediaPlayer} />
                                {playerLabel}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent align="end" alignItemWithTrigger={false} className="w-auto">
                            <SelectGroup>
                                {players.map((player) => (
                                    <SelectItem key={player.value} value={player.value}>
                                        <PlayerIcon player={player.value} className="mr-1 size-9 self-center" />
                                        <div className="flex flex-col gap-0.5">
                                            <span>{player.label}</span>
                                            <span className="text-xs font-normal text-muted-foreground">
                                                {player.description}
                                            </span>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectGroup>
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
                description="Play picks the best source within these limits. The bars run from 360p to 4K.">
                <QualityPicker streaming={streaming} onChange={updateStreaming} />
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

"use client";

import { useTheme } from "next-themes";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { useMediaQuery } from "@/hooks/use-mobile";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";
import { SettingsPage, SettingsRow, SettingsSection } from "../_components/settings-list";

const THEMES = [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
    { value: "system", label: "System" },
];

/** The home page in miniature. Fixed colours: each one shows a theme, whichever is active */
function MiniHome({ dark, className }: { dark?: boolean; className?: string }) {
    const block = dark ? "bg-[#3c3c3c]" : "bg-[#cfd1da]";
    return (
        <div className={cn("absolute inset-0 flex flex-col gap-[6%]", dark ? "bg-black" : "bg-[#f3f4f8]", className)}>
            <div className={cn("flex h-1/2 flex-col justify-end gap-1 p-[8%]", dark ? "bg-[#1d1d1d]" : "bg-[#dadce4]")}>
                <span className={cn("h-1.5 w-2/5 rounded-full", dark ? "bg-white" : "bg-[#0d0d0d]")} />
                <span className="h-1 w-1/5 rounded-full bg-brand" />
            </div>
            <div className="flex flex-1 gap-[4%] px-[8%]">
                {["a", "b", "c"].map((poster) => (
                    <span key={poster} className={cn("h-4/5 flex-1 rounded-[3px]", block)} />
                ))}
            </div>
        </div>
    );
}

export default function AppearancePage() {
    const { theme, setTheme } = useTheme();
    const haptics = useSettingsStore((s) => s.settings.haptics);
    const set = useSettingsStore((s) => s.set);
    // iPhones have no vibration for websites; computers have the API but no motor
    const canVibrate = useMediaQuery("(pointer: coarse)") && "vibrate" in navigator;

    return (
        <SettingsPage title="Appearance" info="Choose how DebridUI looks on this device.">
            <RadioGroup
                aria-label="Theme"
                value={theme}
                onValueChange={(value) => {
                    haptic("tick");
                    setTheme(value);
                }}
                className="grid-cols-3 gap-3 sm:gap-4">
                {THEMES.map(({ value, label }) => (
                    <Label
                        key={value}
                        htmlFor={`theme-${value}`}
                        className="group cursor-pointer flex-col items-stretch gap-2.5">
                        <div className="relative aspect-3/4 sm:aspect-4/3 overflow-hidden rounded-2xl border-2 border-border/50 transition-colors group-hover:border-border group-has-data-checked:border-primary">
                            <MiniHome dark={value !== "light"} />
                            {value === "system" && <MiniHome className="[clip-path:polygon(0_0,100%_0,0_100%)]" />}
                        </div>
                        <span className="flex items-center gap-2 px-0.5 text-sm font-medium">
                            <RadioGroupItem id={`theme-${value}`} value={value} />
                            {label}
                        </span>
                    </Label>
                ))}
            </RadioGroup>
            {canVibrate && (
                <SettingsSection>
                    <SettingsRow
                        htmlFor="haptics"
                        label="Haptic feedback"
                        description="A short tick when you flip a switch, change a choice, or press and hold">
                        <Switch id="haptics" checked={haptics} onCheckedChange={(checked) => set("haptics", checked)} />
                    </SettingsRow>
                </SettingsSection>
            )}
        </SettingsPage>
    );
}

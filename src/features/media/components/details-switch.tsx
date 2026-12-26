import { RowsIcon, SquaresFourIcon } from "@phosphor-icons/react";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";

/** The thumb slides while the icons trade colours */
const MOTION = "duration-250 ease-[cubic-bezier(0.32,0.72,0,1)]";
const ICON = cn(MOTION, "absolute top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground transition-colors");

/** Chips or the whole list */
export function DetailsSwitch() {
    const details = useSettingsStore((s) => !s.settings.quickPlay);
    const setSetting = useSettingsStore((s) => s.set);

    return (
        <Switch
            checked={details}
            onCheckedChange={(checked) => {
                haptic("tick");
                setSetting("quickPlay", !checked);
            }}
            aria-label="Details"
            title="Details"
            // Two views rather than on and off, so the track keeps its colour
            className="cursor-pointer p-0.5 data-checked:border-transparent data-checked:bg-input/90 data-[size=default]:h-8 data-[size=default]:w-15">
            <SwitchThumb
                className={cn(
                    MOTION,
                    "group-data-[size=default]/switch:size-6 data-checked:translate-x-7 dark:data-checked:bg-foreground"
                )}
            />
            <SquaresFourIcon
                className={cn(
                    ICON,
                    "left-1.75 group-data-unchecked/switch:text-foreground dark:group-data-unchecked/switch:text-background"
                )}
                aria-hidden
            />
            <RowsIcon
                className={cn(
                    ICON,
                    "right-1.75 group-data-checked/switch:text-foreground dark:group-data-checked/switch:text-background"
                )}
                aria-hidden
            />
        </Switch>
    );
}

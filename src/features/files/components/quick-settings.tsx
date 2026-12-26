import { GearSixIcon } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { useSettingsStore } from "@/stores/settings";

const OPTIONS = [
    { key: "smartOrder", label: "Smart order", description: "Folders first, then videos, then the rest by name" },
    {
        key: "hideTrash",
        label: "Hide small files",
        description: "Leaves out text, subtitles and unknown files under 1 MB",
    },
] as const;

export function QuickSettings() {
    const set = useSettingsStore((s) => s.set);
    const settings = useSettingsStore((s) => s.settings);

    return (
        <Popover>
            <PopoverTrigger
                render={
                    <Button
                        variant="secondary"
                        size="icon-lg"
                        aria-label="Quick settings"
                        className="[&>svg]:transition-transform [&>svg]:duration-300 aria-expanded:[&>svg]:rotate-45 hover:[&>svg]:rotate-45">
                        <GearSixIcon weight="fill" className="size-5" />
                    </Button>
                }
            />
            <PopoverContent align="end" sideOffset={8} className="w-80 gap-2 p-2">
                <PopoverHeader className="px-3 pt-2">
                    <PopoverTitle>Quick settings</PopoverTitle>
                    <PopoverDescription>How the files inside a torrent are listed</PopoverDescription>
                </PopoverHeader>
                <div>
                    {OPTIONS.map(({ key, label, description }) => (
                        <Item key={key} size="xs" className="relative flex-nowrap hover:bg-foreground/5">
                            <ItemContent>
                                <ItemTitle>
                                    {/* Stretched over the row, so all of it toggles */}
                                    <Label
                                        htmlFor={key}
                                        className="cursor-pointer leading-snug after:absolute after:inset-0">
                                        {label}
                                    </Label>
                                </ItemTitle>
                                <ItemDescription
                                    id={`${key}-description`}
                                    className="line-clamp-none text-xs text-pretty">
                                    {description}
                                </ItemDescription>
                            </ItemContent>
                            <Switch
                                id={key}
                                aria-describedby={`${key}-description`}
                                checked={settings[key]}
                                onCheckedChange={(checked) => set(key, checked)}
                            />
                        </Item>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}

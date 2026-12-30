"use client";

import { useFormatForDisplay } from "@tanstack/react-hotkeys";
import { useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSettingsStore } from "@/stores/settings";
import { useShortcutsDialog } from "@/stores/shortcuts-dialog";
import { TABS } from "./tabs";

interface Shortcut {
    label: string;
    /** Any one of these; the keys of one are pressed in order or together */
    keys: string[][];
}

const getGroups = (mod: string): { title: string; shortcuts: Shortcut[] }[] => [
    {
        title: "Anywhere",
        shortcuts: [
            { label: "Search everything", keys: [[mod, "K"]] },
            { label: "Search this page", keys: [["/"]] },
            ...TABS.map(({ label, key }) => ({ label: `Go to ${label}`, keys: [["G", key]] })),
            { label: "Show shortcuts", keys: [["?"]] },
        ],
    },
    {
        title: "Films and series",
        shortcuts: [
            { label: "Move between posters", keys: [["←", "→", "↑", "↓"]] },
            { label: "Change the featured title", keys: [["←", "→"]] },
        ],
    },
    {
        title: "Files and links",
        shortcuts: [
            { label: "Next", keys: [["J"], ["↓"]] },
            { label: "Previous", keys: [["K"], ["↑"]] },
            { label: "Open or preview", keys: [["Enter"]] },
            { label: "Open or close a folder", keys: [["→", "←"]] },
            { label: "Select", keys: [["X"], ["Space"]] },
            { label: "Select all on the page", keys: [[mod, "A"]] },
            {
                label: "Next or previous page",
                keys: [
                    ["Shift", "N"],
                    ["Shift", "P"],
                ],
            },
        ],
    },
    {
        title: "With a selection",
        shortcuts: [
            { label: "Copy links", keys: [["C"]] },
            { label: "Download", keys: [["D"]] },
            { label: "Download playlist", keys: [["P"]] },
            { label: "Retry failed", keys: [["R"]] },
            { label: "Add to or remove from Airlock", keys: [["A"]] },
            { label: "Delete", keys: [["Del"]] },
            { label: "Clear selection", keys: [["Esc"]] },
        ],
    },
];

export function ShortcutsDialog() {
    const { open, setOpen } = useShortcutsDialog();
    const mod = useFormatForDisplay()("Mod+K", { parts: true })[0];
    const titleRef = useRef<HTMLHeadingElement>(null);
    const isOn = useSettingsStore((s) => s.settings.shortcuts);
    const set = useSettingsStore((s) => s.set);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent
                // Not the switch, which is at the end of the list
                initialFocus={titleRef}
                className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">
                        Keyboard shortcuts
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Every shortcut, and a switch to turn them off
                    </DialogDescription>
                </DialogHeader>

                <div className="gap-x-10 md:columns-2">
                    {getGroups(mod).map(({ title, shortcuts }) => (
                        <section key={title} className="mb-6 break-inside-avoid">
                            <h3 className="mb-1 font-semibold">{title}</h3>
                            <dl>
                                {shortcuts.map(({ label, keys }) => (
                                    <div
                                        key={label}
                                        className="flex min-h-9 items-center justify-between gap-4 border-t border-hairline first:border-t-0">
                                        <dt className="text-muted-foreground">{label}</dt>
                                        <dd className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                                            {keys.map((combo, index) => (
                                                <span key={combo.join()} className="flex items-center gap-1.5">
                                                    {index > 0 && "or"}
                                                    <KbdGroup>
                                                        {combo.map((key) => (
                                                            <Kbd key={key}>{key}</Kbd>
                                                        ))}
                                                    </KbdGroup>
                                                </span>
                                            ))}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    ))}
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-hairline pt-4">
                    <div className="space-y-1">
                        <Label htmlFor="shortcuts" className="cursor-pointer">
                            Single-key shortcuts
                        </Label>
                        <p className="text-pretty text-muted-foreground">
                            Turn off if you use voice control or press keys by accident. Arrows, Enter, Esc, Del and
                            shortcuts with {mod} keep working.
                        </p>
                    </div>
                    <Switch id="shortcuts" checked={isOn} onCheckedChange={(checked) => set("shortcuts", checked)} />
                </div>
            </DialogContent>
        </Dialog>
    );
}

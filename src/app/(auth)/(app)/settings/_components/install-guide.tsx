"use client";

import { CheckIcon, ExportIcon, PlusSquareIcon } from "@phosphor-icons/react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const STEPS = [
    { icon: ExportIcon, title: "Tap Share", hint: "If you can’t see it, open the browser’s ••• menu first" },
    { icon: PlusSquareIcon, title: "Choose Add to Home Screen", hint: "You may need to scroll down to find it" },
    { icon: CheckIcon, title: "Tap Add", hint: "DebridUI is then on your home screen" },
];

/** iPhones and iPads only install from the Share menu */
export function InstallGuide({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Install DebridUI</DialogTitle>
                    <DialogDescription>Add it to your home screen from the browser’s Share menu.</DialogDescription>
                </DialogHeader>
                <ol>
                    {STEPS.map(({ icon: Icon, title, hint }) => (
                        <li
                            key={title}
                            className="flex items-center gap-3 border-t border-hairline py-3 first:border-t-0">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-fill">
                                <Icon weight="bold" aria-hidden className="size-5" />
                            </span>
                            <div className="min-w-0">
                                <p className="font-medium">{title}</p>
                                <p className="text-pretty text-muted-foreground">{hint}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </DialogContent>
        </Dialog>
    );
}

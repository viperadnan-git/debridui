import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSettingsStore } from "@/stores/settings";

export function QuickSettings() {
    const set = useSettingsStore((s) => s.set);
    const resetKey = useSettingsStore((s) => s.resetKey);
    const smartOrder = useSettingsStore((s) => s.settings.smartOrder);
    const hideTrash = useSettingsStore((s) => s.settings.hideTrash);

    const handleReset = () => {
        resetKey("smartOrder");
        resetKey("hideTrash");
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Quick settings"
                    className="size-8 sm:size-9 -mr-1.5 text-muted-foreground hover:text-foreground [&>svg]:transition-transform [&>svg]:duration-300 hover:[&>svg]:rotate-45">
                    <Settings className="size-5 sm:size-[22px]" />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Quick Settings</DialogTitle>
                </DialogHeader>
                <DialogDescription asChild>
                    <div className="flex flex-col gap-4 py-4">
                        <div className="flex items-center justify-between py-2 border-b border-border/50">
                            <Label htmlFor="smart-order" className="text-sm text-foreground">
                                Smart Order
                            </Label>
                            <Switch
                                id="smart-order"
                                checked={smartOrder}
                                onCheckedChange={(checked) => set("smartOrder", checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <Label htmlFor="hide-trash" className="text-sm text-foreground">
                                Hide Trash
                            </Label>
                            <Switch
                                id="hide-trash"
                                checked={hideTrash}
                                onCheckedChange={(checked) => set("hideTrash", checked)}
                            />
                        </div>
                    </div>
                </DialogDescription>
                <DialogFooter className="flex flex-row justify-end gap-2">
                    <Button variant="outline" onClick={handleReset}>
                        Reset
                    </Button>
                    <DialogClose asChild>
                        <Button>Done</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

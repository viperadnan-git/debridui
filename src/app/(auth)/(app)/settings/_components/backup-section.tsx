"use client";

import { Download, Loader2, Upload } from "lucide-react";
import { SectionDivider } from "@/components/layout/section-divider";
import { Button } from "@/components/ui/button";
import { useBackup } from "@/features/settings/hooks/use-backup";
import { cn } from "@/lib/utils";

export function BackupSection() {
    const { exportBackup, isExporting, dropzone, dialog } = useBackup();

    return (
        <section className="space-y-4">
            <SectionDivider label="Backup" />

            <div className="space-y-2">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-sm border border-border/50 p-3">
                    <div>
                        <p className="text-sm">Export</p>
                        <p className="text-xs text-muted-foreground">
                            Save your preferences, addons and accounts to a file
                        </p>
                    </div>
                    <Button variant="outline" onClick={exportBackup} disabled={isExporting}>
                        {isExporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                        Export
                    </Button>
                </div>

                <div
                    {...dropzone.getRootProps()}
                    className={cn(
                        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-sm border border-border/50 p-3 transition-colors duration-200",
                        dropzone.isDragActive && "border-dashed border-primary bg-primary/5"
                    )}>
                    <input {...dropzone.getInputProps()} />
                    <div>
                        <p className="text-sm">Restore</p>
                        <p className="text-xs text-muted-foreground">
                            {dropzone.isDragActive
                                ? "Drop to load this backup"
                                : "Choose a backup file or drop it here"}
                        </p>
                    </div>
                    <Button variant="outline" onClick={dropzone.open}>
                        <Upload className="size-4" />
                        Choose file
                    </Button>
                </div>
            </div>

            {dialog}
        </section>
    );
}

import { memo } from "react";
import { cn } from "@/lib/utils";

interface MdbFooterProps {
    className?: string;
}

export const MediaFooter = memo(function MediaFooter({ className }: MdbFooterProps) {
    return (
        <div className={cn("flex items-center justify-center gap-2 text-sm text-muted-foreground", className)}>
            <span>Powered by</span>
            <a
                href="https://trakt.tv"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-sm outline-none focus-ring hover:text-foreground transition-colors">
                <img src="https://cdn.simpleicons.org/trakt" alt="" className="h-5 w-5" />
                <span className="font-medium">Trakt</span>
            </a>
        </div>
    );
});

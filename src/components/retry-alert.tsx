import { WarningCircleIcon } from "@phosphor-icons/react";
import { Alert, AlertAction, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/** For one part of a page that failed while the rest still works */
export function RetryAlert({ title, onRetry, className }: { title: string; onRetry: () => void; className?: string }) {
    return (
        <Alert className={className}>
            <WarningCircleIcon weight="fill" />
            <AlertTitle>{title}</AlertTitle>
            <AlertAction>
                <Button variant="secondary" size="sm" className="max-md:h-11" onClick={onRetry}>
                    Try again
                </Button>
            </AlertAction>
        </Alert>
    );
}

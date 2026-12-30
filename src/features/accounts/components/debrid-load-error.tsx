import Link from "next/link";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { formatAccountType } from "@/lib/utils";

const ART_BAR = "h-2.5 w-24 rounded-full bg-muted";

/** Takes the place of a list that the debrid service failed to send */
export function DebridLoadError({ title, onRetry }: { title: string; onRetry: () => void }) {
    const { currentAccount } = useAuthGuaranteed();

    return (
        <Empty role="alert" className="px-6">
            {/* The error pages' crooked poster, as list rows */}
            <EmptyMedia aria-hidden className="flex-col gap-2">
                <div className={ART_BAR} />
                <div className="h-2.5 w-24 translate-x-1 rotate-6 rounded-full bg-brand" />
                <div className={ART_BAR} />
            </EmptyMedia>
            <EmptyHeader>
                <EmptyTitle>{title}</EmptyTitle>
                <EmptyDescription>
                    {formatAccountType(currentAccount.type)} didn’t respond or refused the request. If trying again
                    doesn’t help, check your API key.
                </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="flex-row flex-wrap justify-center gap-2">
                <Button variant="secondary" className="max-md:h-11 max-md:px-4" onClick={onRetry}>
                    Try again
                </Button>
                <Link
                    href="/settings/debrid"
                    className={buttonVariants({
                        variant: "ghost",
                        className: "text-muted-foreground max-md:h-11 max-md:px-4",
                    })}>
                    Debrid settings
                </Link>
            </EmptyContent>
        </Empty>
    );
}

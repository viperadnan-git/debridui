import { CircleNotchIcon } from "@phosphor-icons/react/ssr";
import { cn } from "cn";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
    return (
        <CircleNotchIcon
            weight="bold"
            data-slot="spinner"
            role="status"
            aria-label="Loading"
            className={cn("size-4 animate-spin", className)}
            {...props}
        />
    );
}

export { Spinner };

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";

interface UserAvatarProps {
    user?: { name?: string | null; email?: string | null; image?: string | null };
    className?: string;
    /** Size of the initials shown without a picture */
    fallbackClassName?: string;
}

/** Decorative: the name belongs beside it, or in the label of what holds it */
export function UserAvatar({ user, className, fallbackClassName = "text-xs" }: UserAvatarProps) {
    return (
        <Avatar className={className}>
            <AvatarImage src={user?.image || undefined} alt="" />
            <AvatarFallback className={fallbackClassName}>
                {getInitials(user?.name || user?.email || "User")}
            </AvatarFallback>
        </Avatar>
    );
}

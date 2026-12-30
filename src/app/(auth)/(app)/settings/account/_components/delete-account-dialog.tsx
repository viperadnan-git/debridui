"use client";

import { useState } from "react";
import { toast } from "sonner";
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
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { clearAppCache } from "@/lib/utils";
import { getErrorMessage } from "@/lib/utils/error-handling";

export function DeleteAccountDialog({ disabled }: { disabled: boolean }) {
    const [open, setOpen] = useState(false);
    const [password, setPassword] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setIsDeleting(true);
        const toastId = toast.loading("Deleting account…");
        const fail = (error: unknown) => {
            setIsDeleting(false);
            toast.error(`Failed to delete account: ${getErrorMessage(error)}`, { id: toastId });
        };

        try {
            const { error } = await authClient.deleteUser({
                password,
                callbackURL: "/",
            });
            if (error) {
                fail(error.message);
                return;
            }
            // The account is already gone, so a failed cleanup must not read as a failed delete
            await clearAppCache().catch(console.error);
            toast.success("Account deleted", { id: toastId });
        } catch (error) {
            fail(error);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (!next) setPassword("");
            }}>
            <DialogTrigger
                render={
                    <Button size="sm" variant="destructive" disabled={disabled}>
                        Delete
                    </Button>
                }
            />
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete account</DialogTitle>
                    <DialogDescription>
                        Your profile, addons, debrids and history are deleted for good. This can't be undone.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleDelete} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="delete-password">Enter your password to confirm</Label>
                        <PasswordInput
                            id="delete-password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={isDeleting}
                            required
                        />
                    </div>
                    <DialogFooter>
                        <DialogClose
                            render={
                                <Button type="button" variant="outline" disabled={isDeleting}>
                                    Cancel
                                </Button>
                            }
                        />
                        <Button type="submit" variant="destructive" disabled={isDeleting}>
                            {isDeleting ? "Deleting…" : "Delete account"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

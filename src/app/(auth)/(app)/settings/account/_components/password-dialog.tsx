"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { setPassword } from "@/features/auth/actions/user";
import { authAccountsQuery } from "@/features/auth/hooks/use-sign-in-methods";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/utils/error-handling";

const passwordSchema = (hasPassword: boolean) =>
    z
        .object({
            currentPassword: hasPassword ? z.string().min(1, "Enter your current password") : z.string(),
            newPassword: z.string().min(8, "Use at least 8 characters"),
            confirmPassword: z.string().min(1, "Enter the new password again"),
        })
        .refine((data) => data.newPassword === data.confirmPassword, {
            message: "The passwords don't match",
            path: ["confirmPassword"],
        });

const FIELDS = [
    { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
    { name: "newPassword", label: "New password (at least 8 characters)", autoComplete: "new-password" },
    { name: "confirmPassword", label: "New password again", autoComplete: "new-password" },
] as const;

export function PasswordDialog({ hasPassword }: { hasPassword?: boolean }) {
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const form = useForm<z.infer<ReturnType<typeof passwordSchema>>>({
        resolver: zodResolver(passwordSchema(!!hasPassword)),
        defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    });
    const { isSubmitting } = form.formState;
    const title = hasPassword === false ? "Set password" : "Change password";

    const onOpenChange = (next: boolean) => {
        setOpen(next);
        if (!next) form.reset();
    };

    const handleSubmit = form.handleSubmit(async ({ currentPassword, newPassword }) => {
        const toastId = toast.loading("Saving password…");
        try {
            if (hasPassword) {
                const { error } = await authClient.changePassword({
                    currentPassword,
                    newPassword,
                    revokeOtherSessions: true,
                });
                if (error) {
                    toast.error(`Failed to change password: ${error.message}`, { id: toastId });
                    return;
                }
            } else {
                const result = await setPassword(newPassword);
                if (!result.success) {
                    toast.error(`Failed to set password: ${result.error}`, { id: toastId });
                    return;
                }
                queryClient.invalidateQueries({ queryKey: authAccountsQuery.queryKey });
            }
            toast.success("Password saved", { id: toastId });
            onOpenChange(false);
        } catch (error) {
            toast.error(`Failed to save password: ${getErrorMessage(error)}`, { id: toastId });
        }
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger
                render={
                    <Button size="sm" variant="secondary" disabled={hasPassword === undefined}>
                        {hasPassword === false ? "Set" : "Change"}
                    </Button>
                }
            />
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        {hasPassword
                            ? "Your other devices will be signed out."
                            : "Lets you sign in with your email too."}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {FIELDS.filter(({ name }) => hasPassword || name !== "currentPassword").map(
                            ({ name, label, autoComplete }) => (
                                <FormField
                                    key={name}
                                    control={form.control}
                                    name={name}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{label}</FormLabel>
                                            <FormControl>
                                                <PasswordInput
                                                    autoComplete={autoComplete}
                                                    {...field}
                                                    disabled={isSubmitting}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )
                        )}
                        <DialogFooter>
                            <DialogClose
                                render={
                                    <Button type="button" variant="outline" disabled={isSubmitting}>
                                        Cancel
                                    </Button>
                                }
                            />
                            <Button type="submit" disabled={isSubmitting}>
                                {title}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

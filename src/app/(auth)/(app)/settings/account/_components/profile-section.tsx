"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/user-avatar";
import { useToastMutation } from "@/hooks/use-toast-mutation";
import { authClient } from "@/lib/auth-client";
import { SettingsSection } from "../../_components/settings-list";

// Schemas
const profileSchema = z.object({
    name: z.string().min(1, "Name is required"),
    image: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

// Types
type Session = typeof authClient.$Infer.Session;

// Profile Section
export function ProfileSection({ session }: { session: Session | null }) {
    const name = session?.user?.name || session?.user?.email || "User";

    const form = useForm<z.infer<typeof profileSchema>>({
        resolver: zodResolver(profileSchema),
        values: {
            name: session?.user?.name || "",
            image: session?.user?.image || "",
        },
    });

    const mutation = useToastMutation(
        async (values: z.infer<typeof profileSchema>) => {
            const { error } = await authClient.updateUser({
                name: values.name,
                image: values.image || null,
            });
            if (error) throw new Error(error.message || "Failed to save profile");
        },
        { success: "Profile saved", error: "Failed to save profile" }
    );

    return (
        <SettingsSection>
            <div className="flex items-center gap-4 p-4">
                <UserAvatar user={session?.user} className="size-14" fallbackClassName="text-lg" />
                <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">{name}</p>
                    <p className="truncate text-sm text-muted-foreground">{session?.user?.email}</p>
                </div>
            </div>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit((v) => mutation.mutateAsync(v))}
                    className="space-y-4 border-t border-hairline p-4">
                    <div className="grid items-start gap-4 lg:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Name</FormLabel>
                                    <FormControl>
                                        <Input autoComplete="name" {...field} disabled={mutation.isPending} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="image"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Picture link</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="url"
                                            placeholder="https://example.com/me.jpg"
                                            {...field}
                                            disabled={mutation.isPending}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <Button type="submit" size="sm" disabled={!form.formState.isDirty || mutation.isPending}>
                        {mutation.isPending ? "Saving…" : "Save profile"}
                    </Button>
                </form>
            </Form>
        </SettingsSection>
    );
}

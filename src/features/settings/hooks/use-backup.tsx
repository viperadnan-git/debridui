"use client";

import {
    ClockCounterClockwiseIcon,
    DownloadSimpleIcon,
    FileIcon,
    HardDrivesIcon,
    KeyIcon,
    LockIcon,
    PuzzlePieceIcon,
    ShieldCheckIcon,
    ShieldWarningIcon,
    SlidersHorizontalIcon,
} from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useTheme } from "next-themes";
import { type Dispatch, type ReactNode, type SetStateAction, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { getUserAccounts } from "@/features/accounts/actions/user-accounts";
import { USER_ACCOUNTS_KEY } from "@/features/accounts/hooks/use-user-accounts";
import { getUserAddons } from "@/features/addons/actions/addons";
import { USER_ADDONS_KEY } from "@/features/addons/hooks/use-addons";
import { restoreBackup } from "@/features/settings/actions/backup";
import { getUserSettings } from "@/features/settings/actions/settings";
import { hydrateSettingsFromServer, USER_SETTINGS_KEY } from "@/features/settings/hooks/use-user-settings";
import {
    BACKUP_SECTIONS,
    type BackupData,
    BackupPasswordError,
    type BackupSection as BackupSectionKey,
    backupSections,
    createBackup,
    type ParsedBackup,
    parseBackup,
} from "@/features/settings/utils/backup";
import { useToastMutation } from "@/hooks/use-toast-mutation";
import type { AccountType } from "@/lib/schemas";
import { downloadBlob, formatRelativeTime } from "@/lib/utils";
import { normalizeSettings, useSettingsStore } from "@/stores/settings";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const SECTIONS: Record<
    BackupSectionKey,
    { label: string; icon: ReactNode; sensitive?: boolean; summary: (data: BackupData) => string | null }
> = {
    preferences: {
        label: "Preferences",
        icon: <SlidersHorizontalIcon />,
        summary: ({ preferences: p }) =>
            p?.theme || Object.keys(p?.settings ?? {}).length ? "Theme, player, streaming and cache" : null,
    },
    addons: {
        label: "Addons",
        icon: <PuzzlePieceIcon />,
        sensitive: true,
        summary: ({ addons }) => (addons?.length ? plural(addons.length, "addon") : null),
    },
    accounts: {
        label: "Debrid",
        icon: <HardDrivesIcon />,
        sensitive: true,
        summary: ({ accounts }) => (accounts?.length ? plural(accounts.length, "debrid") : null),
    },
    integrations: {
        label: "API keys",
        icon: <KeyIcon />,
        sensitive: true,
        summary: ({ integrations }) => (integrations?.tmdb_api_key ? "TMDB" : null),
    },
};

const MODES = {
    export: {
        title: "Export backup",
        description: "Choose what to include in the file.",
        action: "Download",
        icon: <DownloadSimpleIcon weight="bold" />,
    },
    unlock: {
        title: "Unlock backup",
        description: "Enter the password used when this backup was exported.",
        action: "Unlock",
        icon: <LockIcon />,
    },
    restore: {
        title: "Restore backup",
        description: "Choose what to restore.",
        action: "Restore",
        icon: <ClockCounterClockwiseIcon weight="bold" />,
    },
};

const MAX_FILE_SIZE = 1024 * 1024;

const pick = (data: BackupData, keys: Set<BackupSectionKey>): BackupData =>
    Object.fromEntries(Object.entries(data).filter(([key]) => keys.has(key as BackupSectionKey)));

function BackupFile({
    fileName,
    encrypted,
    exportedAt,
}: {
    fileName: string;
    encrypted: boolean;
    exportedAt?: string;
}) {
    const date = exportedAt ? new Date(exportedAt) : undefined;
    return (
        <Item variant="muted" size="sm">
            <ItemMedia variant="icon">
                <FileIcon />
            </ItemMedia>
            <ItemContent className="min-w-0">
                <ItemTitle className="block max-w-full truncate" title={fileName}>
                    {fileName}
                </ItemTitle>
                {(encrypted || date) && (
                    <ItemDescription className="text-xs">
                        {encrypted && "Encrypted"}
                        {encrypted && date && " · "}
                        {date && <span title={format(date, "PPpp")}>Exported {formatRelativeTime(date)}</span>}
                    </ItemDescription>
                )}
            </ItemContent>
        </Item>
    );
}

type DialogState =
    | { mode: "export"; data: BackupData }
    | { mode: "restore"; backup: ParsedBackup; fileName: string }
    | { mode: "unlock"; text: string; fileName: string };

interface SectionPickerProps {
    data: BackupData;
    /** An export shows what it has nothing for; a restore leaves it out */
    hidesEmpty: boolean;
    selected: Set<BackupSectionKey>;
    onChange: Dispatch<SetStateAction<Set<BackupSectionKey>>>;
    disabled: boolean;
}

function SectionPicker({ data, hidesEmpty, selected, onChange, disabled }: SectionPickerProps) {
    return (
        <ItemGroup
            role="group"
            aria-label="What to include"
            className="gap-0 overflow-hidden rounded-2xl border has-data-[size=xs]:gap-0">
            {BACKUP_SECTIONS.map((key) => {
                const { label, icon, summary } = SECTIONS[key];
                const detail = summary(data);
                if (hidesEmpty && !detail) return null;
                return (
                    <Item
                        key={key}
                        variant="row"
                        size="xs"
                        className="has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50"
                        render={
                            <label htmlFor={`backup-${key}`}>
                                <Checkbox
                                    id={`backup-${key}`}
                                    checked={selected.has(key)}
                                    disabled={!detail || disabled}
                                    onCheckedChange={(checked) =>
                                        onChange((prev) => {
                                            const next = new Set(prev);
                                            if (checked) next.add(key);
                                            else next.delete(key);
                                            return next;
                                        })
                                    }
                                />
                                <ItemMedia variant="icon" className="text-muted-foreground">
                                    {icon}
                                </ItemMedia>
                                <ItemContent>
                                    <ItemTitle>{label}</ItemTitle>
                                    <ItemDescription className="text-xs">
                                        {detail ?? "Nothing to export"}
                                    </ItemDescription>
                                </ItemContent>
                            </label>
                        }
                    />
                );
            })}
        </ItemGroup>
    );
}

interface PasswordFormProps {
    mode: "export" | "unlock";
    password: string;
    error?: string;
    onChange: (password: string) => void;
    hasSensitive: boolean;
    disabled: boolean;
    onSubmit: () => void;
}

function PasswordForm({ mode, password, error, onChange, hasSensitive, disabled, onSubmit }: PasswordFormProps) {
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                onSubmit();
            }}>
            <Field data-invalid={!!error}>
                <FieldLabel htmlFor="backup-password">
                    Password
                    {mode === "export" && <span className="text-muted-foreground">(optional)</span>}
                </FieldLabel>
                <PasswordInput
                    id="backup-password"
                    autoFocus={mode === "unlock"}
                    autoComplete={mode === "export" ? "new-password" : "off"}
                    value={password}
                    disabled={disabled}
                    aria-invalid={!!error}
                    onChange={(e) => onChange(e.target.value)}
                />
                <FieldError>{error}</FieldError>
                {mode === "export" && (password || hasSensitive) && (
                    <FieldDescription className="flex gap-2 text-xs">
                        {password ? (
                            <ShieldCheckIcon className="size-4 shrink-0 text-primary" />
                        ) : (
                            <ShieldWarningIcon className="size-4 shrink-0 text-primary" />
                        )}
                        {password
                            ? "Encrypted with AES-256. The backup can't be restored without this password."
                            : "Without a password, API keys are saved in plain text."}
                    </FieldDescription>
                )}
            </Field>
        </form>
    );
}

interface BackupContentProps {
    dialog: DialogState | null;
    selected: Set<BackupSectionKey>;
    onSelectedChange: SectionPickerProps["onChange"];
    password: string;
    passwordError?: string;
    onPasswordChange: (password: string) => void;
    busy: boolean;
    canSubmit: boolean;
    onSubmit: () => void;
}

function BackupContent({
    dialog,
    selected,
    onSelectedChange,
    password,
    passwordError,
    onPasswordChange,
    busy,
    canSubmit,
    onSubmit,
}: BackupContentProps) {
    const data = dialog?.mode === "export" ? dialog.data : dialog?.mode === "restore" ? dialog.backup.data : undefined;
    const mode = dialog && MODES[dialog.mode];

    return (
        <DialogContent className="grid-cols-[minmax(0,1fr)] sm:max-w-md">
            <DialogHeader>
                <DialogTitle>{mode?.title}</DialogTitle>
                <DialogDescription>{mode?.description}</DialogDescription>
            </DialogHeader>

            {(dialog?.mode === "restore" || dialog?.mode === "unlock") && (
                <BackupFile
                    fileName={dialog.fileName}
                    encrypted={dialog.mode === "unlock" || dialog.backup.encrypted}
                    exportedAt={dialog.mode === "restore" ? dialog.backup.exportedAt : undefined}
                />
            )}

            {data && (
                <SectionPicker
                    data={data}
                    hidesEmpty={dialog?.mode === "restore"}
                    selected={selected}
                    onChange={onSelectedChange}
                    disabled={busy}
                />
            )}

            {dialog?.mode === "restore" && dialog.backup.skipped.length > 0 && (
                <p className="text-xs text-destructive">
                    Skipped invalid sections: {dialog.backup.skipped.map((key) => SECTIONS[key].label).join(", ")}
                </p>
            )}

            {(dialog?.mode === "export" || dialog?.mode === "unlock") && (
                <PasswordForm
                    mode={dialog.mode}
                    password={password}
                    error={passwordError}
                    onChange={onPasswordChange}
                    hasSensitive={[...selected].some((key) => SECTIONS[key].sensitive)}
                    disabled={busy}
                    onSubmit={onSubmit}
                />
            )}

            {dialog?.mode === "restore" && (
                <p className="text-xs text-muted-foreground">
                    Preferences replace your current ones. Addons and debrids are added alongside existing ones;
                    duplicates are skipped.
                </p>
            )}

            <DialogFooter>
                <DialogClose
                    render={
                        <Button variant="outline" disabled={busy}>
                            Cancel
                        </Button>
                    }
                />
                <Button disabled={!canSubmit} onClick={onSubmit}>
                    {busy ? <Spinner /> : mode?.icon}
                    {mode?.action}
                </Button>
            </DialogFooter>
        </DialogContent>
    );
}

/** Export and restore flow; render `dialog` and wire `dropzone` to a drop target. */
export function useBackup() {
    const queryClient = useQueryClient();
    const { theme, setTheme } = useTheme();
    const setMultiple = useSettingsStore((s) => s.setMultiple);
    const [isOpen, setIsOpen] = useState(false);
    const [dialog, setDialog] = useState<DialogState | null>(null);
    const [selected, setSelected] = useState<Set<BackupSectionKey>>(new Set());
    const [password, setPassword] = useState("");
    const [passwordError, setPasswordError] = useState<string>();

    const openDialog = (state: DialogState) => {
        if (state.mode !== "unlock") {
            const data = state.mode === "export" ? state.data : state.backup.data;
            setSelected(new Set(BACKUP_SECTIONS.filter((key) => SECTIONS[key].summary(data))));
        }
        setPassword("");
        setPasswordError(undefined);
        setDialog(state);
        setIsOpen(true);
    };

    const prepareExport = useToastMutation(
        async (): Promise<BackupData> => {
            const [addons, accounts, serverSettings] = await Promise.all([
                queryClient.ensureQueryData({ queryKey: USER_ADDONS_KEY, queryFn: () => getUserAddons() }),
                queryClient.ensureQueryData({ queryKey: USER_ACCOUNTS_KEY, queryFn: () => getUserAccounts() }),
                queryClient.ensureQueryData({ queryKey: USER_SETTINGS_KEY, queryFn: () => getUserSettings() }),
            ]);
            const { tmdbApiKey: _, ...settings } = useSettingsStore.getState().settings;
            return {
                preferences: { theme: backupSections.preferences.shape.theme.parse(theme), settings },
                addons: addons.map(({ name, url, enabled }) => ({ name, url, enabled })),
                accounts: accounts.map(({ type, name, apiKey }) => ({ type: type as AccountType, name, apiKey })),
                integrations: serverSettings ?? {},
            };
        },
        { error: "Failed to prepare backup" },
        { onSuccess: (data) => openDialog({ mode: "export", data }) }
    );

    const restore = useToastMutation(
        async (data: BackupData) => {
            const { preferences, ...server } = data;
            const result = Object.keys(server).length
                ? await restoreBackup(server)
                : { addedAddons: 0, addedAccounts: 0 };
            // After the server call, so a failed restore changes nothing
            if (preferences) {
                const { tmdbApiKey: _, ...settings } = normalizeSettings(
                    preferences.settings,
                    useSettingsStore.getState().settings
                );
                setMultiple(settings);
                if (preferences.theme) setTheme(preferences.theme);
            }
            if (data.integrations) hydrateSettingsFromServer(data.integrations);
            return result;
        },
        { error: "Failed to restore backup" },
        {
            onSuccess: ({ addedAddons, addedAccounts }, data) => {
                if (data.addons) queryClient.invalidateQueries({ queryKey: USER_ADDONS_KEY });
                if (data.accounts) queryClient.invalidateQueries({ queryKey: USER_ACCOUNTS_KEY });
                if (data.integrations) queryClient.invalidateQueries({ queryKey: USER_SETTINGS_KEY });
                const added = [
                    addedAddons && plural(addedAddons, "addon"),
                    addedAccounts && plural(addedAccounts, "debrid"),
                ].filter(Boolean);
                toast.success("Backup restored", {
                    description: added.length ? `Added ${added.join(" and ")}` : undefined,
                });
                setIsOpen(false);
            },
        }
    );

    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
        accept: { "application/json": [".json"] },
        maxFiles: 1,
        maxSize: MAX_FILE_SIZE,
        noClick: true,
        noKeyboard: true,
        onDropRejected: ([rejection]) =>
            toast.error(
                rejection?.errors[0]?.code === "file-too-large"
                    ? "Backup file is larger than 1 MB"
                    : "Choose a .json backup file"
            ),
        onDropAccepted: async ([file]) => {
            let text = "";
            try {
                text = await file.text();
                openDialog({ mode: "restore", backup: await parseBackup(text), fileName: file.name });
            } catch (error) {
                if (error instanceof BackupPasswordError) openDialog({ mode: "unlock", text, fileName: file.name });
                else toast.error("Can't read backup", { description: (error as Error).message });
            }
        },
    });

    const unlock = useToastMutation(
        ({ text }: Extract<DialogState, { mode: "unlock" }>) => parseBackup(text, password),
        undefined,
        {
            onSuccess: (backup, { fileName }) => openDialog({ mode: "restore", backup, fileName }),
            onError: (error) => {
                if (error instanceof BackupPasswordError) return setPasswordError(error.message);
                toast.error("Can't read backup", { description: error.message });
                setIsOpen(false);
            },
        }
    );

    const download = useToastMutation(
        async (data: BackupData) => {
            const backup = await createBackup(pick(data, selected), password || undefined);
            downloadBlob(
                new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }),
                `debridui-backup-${new Date().toISOString().slice(0, 10)}.json`
            );
        },
        { success: "Backup downloaded", error: "Failed to create backup" },
        { onSuccess: () => setIsOpen(false) }
    );

    const busy = restore.isPending || unlock.isPending || download.isPending;
    const canSubmit = !busy && (dialog?.mode === "unlock" ? !!password : selected.size > 0);

    const submit = () => {
        if (!canSubmit) return;
        if (dialog?.mode === "export") download.mutate(dialog.data);
        else if (dialog?.mode === "restore") restore.mutate(pick(dialog.backup.data, selected));
        else if (dialog?.mode === "unlock") {
            setPasswordError(undefined);
            unlock.mutate(dialog);
        }
    };

    return {
        exportBackup: () => prepareExport.mutate(),
        isExporting: prepareExport.isPending,
        dropzone: { getRootProps, getInputProps, isDragActive, open },
        dialog: (
            <Dialog
                open={isOpen}
                onOpenChange={(next) => !next && !busy && setIsOpen(false)}
                // Cleared only now, so the dialog keeps its size while it closes
                onOpenChangeComplete={(open) => !open && setDialog(null)}>
                <BackupContent
                    dialog={dialog}
                    selected={selected}
                    onSelectedChange={setSelected}
                    password={password}
                    passwordError={passwordError}
                    onPasswordChange={setPassword}
                    busy={busy}
                    canSubmit={canSubmit}
                    onSubmit={submit}
                />
            </Dialog>
        ),
    };
}

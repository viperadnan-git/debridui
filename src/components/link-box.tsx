"use client";

import { ClipboardIcon, XIcon } from "@phosphor-icons/react";
import type { ComponentProps, ReactNode } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

interface LinkBoxProps extends Omit<ComponentProps<typeof InputGroupTextarea>, "onChange" | "onSubmit"> {
    value: string;
    onChange: (value: string) => void;
    onPasteClick: () => void;
    onSubmit: () => void;
    submitLabel: string;
    canSubmit: boolean;
    isSubmitting: boolean;
    /** More actions, before the submit button */
    children?: ReactNode;
}

/** The box links are pasted into, on Files and Links */
export function LinkBox({
    value,
    onChange,
    onPasteClick,
    onSubmit,
    submitLabel,
    canSubmit,
    isSubmitting,
    disabled,
    children,
    ...props
}: LinkBoxProps) {
    return (
        <InputGroup>
            <InputGroupTextarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                rows={2}
                className="max-h-48 px-4 pt-3.5 wrap-anywhere"
                {...props}
            />
            <InputGroupAddon align="block-end" className="gap-1 px-2 pb-2">
                {value.trim() ? (
                    <InputGroupButton size="sm" onClick={() => onChange("")} disabled={disabled}>
                        <XIcon weight="bold" />
                        Clear
                    </InputGroupButton>
                ) : (
                    <InputGroupButton size="sm" onClick={onPasteClick} disabled={disabled}>
                        <ClipboardIcon />
                        Paste
                    </InputGroupButton>
                )}
                <div className="ml-auto flex items-center gap-1">
                    {children}
                    <InputGroupButton
                        size="sm"
                        variant="default"
                        onClick={onSubmit}
                        disabled={disabled || !canSubmit}
                        className="px-4">
                        {isSubmitting && <Spinner />}
                        {submitLabel}
                    </InputGroupButton>
                </div>
            </InputGroupAddon>
        </InputGroup>
    );
}

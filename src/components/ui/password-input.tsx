"use client";

import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { type ComponentProps, useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";

interface PasswordInputProps extends Omit<ComponentProps<typeof InputGroupInput>, "type"> {
    /** Initial reveal state. Defaults to false (masked). */
    defaultRevealed?: boolean;
    /** Override input type when revealed. Defaults to "text". */
    revealAs?: "text" | "email" | "url";
}

export function PasswordInput({ defaultRevealed = false, revealAs = "text", disabled, ...props }: PasswordInputProps) {
    const [revealed, setRevealed] = useState(defaultRevealed);

    return (
        <InputGroup>
            <InputGroupInput {...props} type={revealed ? revealAs : "password"} disabled={disabled} />
            <InputGroupAddon align="inline-end">
                <InputGroupButton
                    size="icon-xs"
                    onClick={() => setRevealed((v) => !v)}
                    disabled={disabled}
                    tabIndex={-1}
                    aria-label={revealed ? "Hide value" : "Show value"}
                    aria-pressed={revealed}>
                    {revealed ? <EyeSlashIcon /> : <EyeIcon />}
                </InputGroupButton>
            </InputGroupAddon>
        </InputGroup>
    );
}

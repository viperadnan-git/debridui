"use client";

import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { type ComponentProps, useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";

export function PasswordInput({ disabled, ...props }: Omit<ComponentProps<typeof InputGroupInput>, "type">) {
    const [revealed, setRevealed] = useState(false);

    return (
        <InputGroup>
            <InputGroupInput {...props} type={revealed ? "text" : "password"} disabled={disabled} />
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
